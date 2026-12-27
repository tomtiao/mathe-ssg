import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { questionPagePath, subjectCodes } from '../shared/question-bank.ts'

const IMAGE_COLUMNS = ['img0', 'img1', 'img2', 'img3', 'img4', 'img5']
const PNG_SIGNATURE = Buffer.from('89504e470d0a1a0a', 'hex')
const JPEG_SIGNATURE = Buffer.from('ffd8ff', 'hex')
const RIFF_SIGNATURE = Buffer.from('RIFF')
const WEBP_SIGNATURE = Buffer.from('WEBP')
const IMAGE_DIRECTORY = 'question-images'

function readImageDimensions(bytes, extension) {
  if (extension === 'png') {
    if (bytes.length >= 24) {
      return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
    }
    return null
  }
  if (extension === 'webp') {
    if (bytes.length < 25) {
      return null
    }
    const chunk = bytes.subarray(12, 16).toString('ascii')
    if (chunk === 'VP8L' && bytes[20] === 0x2f) {
      const bits = bytes.readUInt32LE(21)
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
    }
    if (chunk === 'VP8X' && bytes.length >= 30) {
      return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) }
    }
    if (
      chunk === 'VP8 ' &&
      bytes.length >= 30 &&
      bytes[23] === 0x9d &&
      bytes[24] === 0x01 &&
      bytes[25] === 0x2a
    ) {
      return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff }
    }
    return null
  }
  let offset = 2
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      break
    }
    while (offset < bytes.length && bytes[offset] === 0xff) {
      offset++
    }
    if (offset >= bytes.length) {
      break
    }
    const marker = bytes[offset++]
    if (marker === 0xd9 || marker === 0xda) {
      break
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      continue
    }
    if (offset + 2 > bytes.length) {
      break
    }
    const length = bytes.readUInt16BE(offset)
    if (length < 2 || offset + length > bytes.length) {
      break
    }
    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf)
    if (isSof && length >= 7) {
      return { width: bytes.readUInt16BE(offset + 5), height: bytes.readUInt16BE(offset + 3) }
    }
    offset += length
  }
  return null
}

function exportImage(blob, directory, exported) {
  if (!blob?.length) {
    return null
  }
  const bytes = Buffer.from(blob)
  let extension
  if (bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    extension = 'png'
  } else if (bytes.subarray(0, JPEG_SIGNATURE.length).equals(JPEG_SIGNATURE)) {
    extension = 'jpg'
  } else if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).equals(RIFF_SIGNATURE) &&
    bytes.subarray(8, 12).equals(WEBP_SIGNATURE)
  ) {
    extension = 'webp'
  } else if (
    bytes.subarray(0, 6).toString() === '<html>' &&
    bytes.includes('<title>404 Not Found</title>')
  ) {
    return null
  } else {
    throw new Error('Unsupported question image format')
  }

  const digest = createHash('sha256').update(bytes).digest('hex')
  const filename = `${digest}.${extension}`
  if (!exported.has(filename)) {
    const prefix = digest.slice(0, 2)
    const path = join(directory, prefix, filename)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, bytes)
    const dims = readImageDimensions(bytes, extension)
    exported.set(filename, { src: `/${IMAGE_DIRECTORY}/${prefix}/${filename}`, ...(dims ?? {}) })
  }
  return exported.get(filename)
}

const PAGE_SIZE = 5

function exportQuestionBank(databasePath, catalogPath, directory) {
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
  if (catalog.code !== 0 || !Array.isArray(catalog.data?.trees) || !catalog.data.trees.length) {
    throw new Error('Expected a catalog export containing data.trees')
  }

  const sections = new Map()
  const routes = []
  for (const lesson of catalog.data.trees) {
    const subject = subjectCodes.get(lesson.name)
    if (!subject) {
      throw new Error(`Unsupported subject: ${lesson.name}`)
    }
    routes.push(`/lesson/${lesson.name}`)
    for (const chapter of lesson.data) {
      for (const section of chapter.children) {
        if (!/^[a-z0-9_-]+$/i.test(section.id)) {
          throw new Error(`Invalid section ID: ${section.id}`)
        }
        sections.set(`${subject}/${section.id}`, {
          lesson: lesson.name,
          id: section.id,
          questions: []
        })
      }
    }
  }

  const exported = new Map()
  let missingImages = 0
  let questionCount = 0
  const dataDirectory = join(directory, 'data')
  const imageDirectory = join(directory, IMAGE_DIRECTORY)
  mkdirSync(dataDirectory)
  mkdirSync(imageDirectory)
  const database = new DatabaseSync(databasePath, { readOnly: true })
  try {
    const sql =
      'SELECT tk, tid, diff, uid, answer, img0, img1, img2, img3, img4, img5 FROM question ORDER BY id'
    for (const { tk, tid, diff, uid, answer, ...blobs } of database.prepare(sql).iterate()) {
      const section = sections.get(`${tk}/${tid}`)
      if (!section) {
        throw new Error(`Question belongs to an unknown section: ${tk}/${tid}`)
      }
      const id = `${tid}${diff}${uid}`
      const images = IMAGE_COLUMNS.map((column) => {
        const image = exportImage(blobs[column], imageDirectory, exported)
        if (!image) {
          missingImages++
        }
        return image
      })
      const options = images.slice(1, 5).map((image, index) => ({
        src: image?.src ?? null,
        ...(image?.width ? { width: image.width, height: image.height } : {}),
        correct: index + 1 === Number(answer)
      }))
      if (!options.some((option) => option.correct)) {
        throw new Error(`Invalid answer for question ${id}`)
      }
      // Preserve shuffled options while keeping prerendered and hydrated order identical.
      const order = createHash('sha256').update(id).digest()
      for (let index = options.length - 1; index > 0; index--) {
        const other = order[index] % (index + 1)
        const option = options[index]
        options[index] = options[other]
        options[other] = option
      }
      section.questions.push({ id, diff, stem: images[0], options, explanation: images[5] })
      questionCount++
    }
  } finally {
    database.close()
  }
  if (!questionCount) {
    throw new Error('The question table is empty')
  }

  writeFileSync(join(dataDirectory, 'catalog.json'), JSON.stringify(catalog.data))
  for (const [key, { lesson, id, questions }] of sections) {
    const totalPages = Math.max(1, Math.ceil(questions.length / PAGE_SIZE))
    const pageDirectory = join(dataDirectory, key)
    mkdirSync(pageDirectory, { recursive: true })
    for (let page = 1; page <= totalPages; page++) {
      const offset = (page - 1) * PAGE_SIZE
      routes.push(questionPagePath(lesson, id, page))
      writeFileSync(
        join(pageDirectory, `${page}.json`),
        JSON.stringify({
          totalPages,
          offset,
          questions: questions.slice(offset, offset + PAGE_SIZE)
        })
      )
    }
  }
  writeFileSync(join(directory, 'routes.json'), JSON.stringify(routes))
  process.stdout.write(`Exported ${questionCount} questions and ${exported.size} unique images.\n`)
  if (missingImages) {
    process.stdout.write(`Question images missing in the source: ${missingImages}.\n`)
  }
}

async function run(databasePath, catalogPath, dev) {
  const directory = mkdtempSync(join(tmpdir(), 'mathe-question-bank-'))
  try {
    exportQuestionBank(databasePath, catalogPath, directory)
    const command = dev ? 'dev' : 'generate'
    const child = spawn(process.execPath, [resolve('node_modules/nuxt/bin/nuxt.mjs'), command], {
      stdio: 'inherit',
      env: { ...process.env, MATHE_QUESTION_BANK_DIR: directory }
    })
    const signals = ['SIGINT', 'SIGTERM']
    const forward = (signal) => child.kill(signal)
    for (const signal of signals) {
      process.once(signal, forward)
    }
    try {
      const [code, signal] = await once(child, 'exit')
      if (dev && signal === 'SIGINT') {
        return
      }
      if (code !== 0) {
        throw new Error(`Nuxt ${command} failed (${signal || code})`)
      }
      if (!dev) {
        cpSync(join(directory, 'data'), join('.output/public', 'question-data'), {
          recursive: true
        })
        cpSync(join(directory, IMAGE_DIRECTORY), join('.output/public', IMAGE_DIRECTORY), {
          recursive: true
        })
      }
    } finally {
      for (const signal of signals) {
        process.removeListener(signal, forward)
      }
    }
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

const args = process.argv.slice(2)
const dev = args[0] === '--dev'
const [databasePath, catalogPath] = dev ? args.slice(1) : args
if (!databasePath || !catalogPath) {
  process.stderr.write('Usage: yarn generate:sqlite /path/to/mathe.db /path/to/clist.json\n')
  process.exitCode = 1
} else {
  run(databasePath, catalogPath, dev).catch((error) => {
    process.stderr.write(`${error.message}\n`)
    process.exitCode = 1
  })
}
