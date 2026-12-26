import { createHash } from 'node:crypto'
import { createReadStream, existsSync, rmSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { cpus } from 'node:os'
import { resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const IMAGE_COLUMNS = ['img0', 'img1', 'img2', 'img3', 'img4', 'img5']
const PNG_SIGNATURE = Buffer.from('89504e470d0a1a0a', 'hex')
const JPEG_SIGNATURE = Buffer.from('ffd8ff', 'hex')

const require = createRequire(import.meta.url)

function loadSharp () {
  try {
    return require('sharp')
  } catch (error) {
    throw new Error('Could not load "sharp". Install it or set NODE_PATH to a directory containing sharp.', { cause: error })
  }
}

function detectFormat (bytes) {
  if (bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) { return 'png' }
  if (bytes.subarray(0, JPEG_SIGNATURE.length).equals(JPEG_SIGNATURE)) { return 'jpg' }
  return null
}

function sha256File (path) {
  return new Promise((resolveHash, reject) => {
    const hash = createHash('sha256')
    const stream = createReadStream(path)
    stream.on('data', chunk => hash.update(chunk))
    stream.on('end', () => resolveHash(hash.digest('hex')))
    stream.on('error', reject)
  })
}

async function runPool (items, concurrency, worker) {
  let index = 0
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, async () => {
    while (true) {
      const current = index++
      if (current >= items.length) { break }
      await worker(items[current], current)
    }
  }))
}

async function convertDatabase (inputPath, outputPath, force) {
  const inputResolved = resolve(inputPath)
  const outputResolved = resolve(outputPath)
  if (inputResolved === outputResolved) {
    throw new Error('Output path must differ from input path.')
  }
  if (!existsSync(inputResolved)) {
    throw new Error(`Input database not found: ${inputResolved}`)
  }
  if (existsSync(outputResolved)) {
    if (!force) {
      throw new Error(`Output file already exists: ${outputResolved} (pass --force to overwrite)`)
    }
    rmSync(outputResolved)
  }

  const sharp = loadSharp()
  sharp.concurrency(1)
  const concurrency = Math.max(1, cpus().length)

  const inputDb = new DatabaseSync(inputResolved, { readOnly: true })
  const outputDb = new DatabaseSync(outputResolved)
  const startedAt = performance.now()

  try {
    const tables = inputDb
      .prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND sql IS NOT NULL")
      .all()
    const indexes = inputDb
      .prepare("SELECT sql FROM sqlite_master WHERE type = 'index' AND sql IS NOT NULL")
      .all()
    const columns = inputDb
      .prepare('PRAGMA table_info(question)')
      .all()
      .map(col => col.name)
    if (!columns.length) {
      throw new Error('Table "question" was not found in the input database.')
    }

    for (const { sql } of tables) {
      outputDb.exec(sql)
    }

    const quotedCols = columns.map(name => `"${name.replace(/"/g, '""')}"`).join(', ')
    const placeholders = columns.map(() => '?').join(', ')
    const orderClause = columns.includes('id') ? ' ORDER BY id' : ''
    const rows = inputDb.prepare(`SELECT ${quotedCols} FROM question${orderClause}`).all()

    const uniqueImages = new Map()
    let rawBlobBytes = 0
    for (const row of rows) {
      for (const col of IMAGE_COLUMNS) {
        if (!columns.includes(col)) { continue }
        const blob = row[col]
        if (!blob?.length) { continue }
        const bytes = Buffer.from(blob)
        rawBlobBytes += bytes.length
        const format = detectFormat(bytes)
        if (!format) { continue }
        const digest = createHash('sha256').update(bytes).digest('hex')
        if (!uniqueImages.has(digest)) {
          uniqueImages.set(digest, { bytes, format, output: bytes, converted: false })
        }
      }
    }

    const entries = [...uniqueImages.values()]
    let convertedPng = 0
    let convertedJpg = 0
    let keptOriginal = 0
    let processed = 0

    await runPool(entries, concurrency, async (entry) => {
      const webp = await sharp(entry.bytes).webp({ lossless: true, effort: 4 }).toBuffer()
      if (webp.length < entry.bytes.length) {
        entry.output = webp
        entry.converted = true
        entry.bytes = null
        if (entry.format === 'png') { convertedPng++ } else { convertedJpg++ }
      } else {
        entry.output = entry.bytes
        entry.bytes = null
        keptOriginal++
      }
      processed++
      if (processed % 5000 === 0 || processed === entries.length) {
        process.stdout.write(`Processed ${processed}/${entries.length} unique images...\n`)
      }
    })

    let outBlobBytes = 0
    const insertStmt = outputDb.prepare(`INSERT INTO question (${quotedCols}) VALUES (${placeholders})`)
    outputDb.exec('BEGIN')
    try {
      for (const row of rows) {
        const values = columns.map((col) => {
          const val = row[col]
          if (!IMAGE_COLUMNS.includes(col) || !val?.length) { return val ?? null }
          const bytes = Buffer.from(val)
          const format = detectFormat(bytes)
          if (!format) {
            outBlobBytes += bytes.length
            return bytes
          }
          const digest = createHash('sha256').update(bytes).digest('hex')
          const out = uniqueImages.get(digest).output
          outBlobBytes += out.length
          return out
        })
        insertStmt.run(...values)
      }
      outputDb.exec('COMMIT')
    } catch (error) {
      outputDb.exec('ROLLBACK')
      throw error
    }

    // Copy any non-question tables verbatim
    for (const { name } of tables) {
      if (name === 'question') { continue }
      const extraCols = inputDb.prepare(`PRAGMA table_info("${name.replace(/"/g, '""')}")`).all().map(c => c.name)
      if (!extraCols.length) { continue }
      const qCols = extraCols.map(c => `"${c.replace(/"/g, '""')}"`).join(', ')
      const qPh = extraCols.map(() => '?').join(', ')
      const extraRows = inputDb.prepare(`SELECT ${qCols} FROM "${name.replace(/"/g, '""')}"`).all()
      const extraInsert = outputDb.prepare(`INSERT INTO "${name.replace(/"/g, '""')}" (${qCols}) VALUES (${qPh})`)
      outputDb.exec('BEGIN')
      try {
        for (const row of extraRows) {
          extraInsert.run(...extraCols.map(c => row[c] ?? null))
        }
        outputDb.exec('COMMIT')
      } catch (error) {
        outputDb.exec('ROLLBACK')
        throw error
      }
    }

    for (const { sql } of indexes) {
      outputDb.exec(sql)
    }
    outputDb.exec('VACUUM')

    const inputSize = statSync(inputResolved).size
    const outputSize = statSync(outputResolved).size
    const digest = await sha256File(outputResolved)
    const elapsed = ((performance.now() - startedAt) / 1000).toFixed(1)
    const fmtMb = n => `${(n / 1024 / 1024).toFixed(2)} MB`
    const pct = (before, after) => before ? `${((1 - after / before) * 100).toFixed(1)}%` : '0.0%'

    process.stdout.write([
      '',
      `Done in ${elapsed}s (concurrency=${concurrency}, sharp ${sharp.versions.sharp}).`,
      `Rows: ${rows.length} | Unique convertible images: ${entries.length}`,
      `Converted: ${convertedPng} PNG + ${convertedJpg} JPG -> lossless WebP | Kept original: ${keptOriginal}`,
      `Image blobs (sum): ${fmtMb(rawBlobBytes)} -> ${fmtMb(outBlobBytes)} (-${pct(rawBlobBytes, outBlobBytes)})`,
      `SQLite file size:  ${fmtMb(inputSize)} -> ${fmtMb(outputSize)} (-${pct(inputSize, outputSize)})`,
      `SHA-256: ${digest}  mathe.db`,
      ''
    ].join('\n'))
  } finally {
    inputDb.close()
    outputDb.close()
  }
}

const rawArgs = process.argv.slice(2)
const force = rawArgs.includes('--force')
const positional = rawArgs.filter(arg => arg !== '--force')
const [inputPath, outputPath] = positional

if (!inputPath || !outputPath) {
  process.stderr.write('Usage: node scripts/convert-sqlite-webp.mjs <input.db> <output.db> [--force]\n')
  process.exitCode = 1
} else {
  convertDatabase(inputPath, outputPath, force).catch((error) => {
    process.stderr.write(`${error.message}\n`)
    process.exitCode = 1
  })
}
