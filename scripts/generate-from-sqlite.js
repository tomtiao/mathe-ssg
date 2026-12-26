const { spawn } = require('node:child_process')
const { createHash } = require('node:crypto')
const { once } = require('node:events')
const { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs')
const { createServer } = require('node:http')
const { tmpdir } = require('node:os')
const { dirname, join } = require('node:path')
const { DatabaseSync } = require('node:sqlite')

const IMAGE_COLUMNS = ['img0', 'img1', 'img2', 'img3', 'img4', 'img5']
const PNG_SIGNATURE = Buffer.from('89504e470d0a1a0a', 'hex')
const JPEG_SIGNATURE = Buffer.from('ffd8ff', 'hex')
const IMAGE_DIRECTORY = 'question-images'

function exportImage (blob, directory, exported) {
  if (!blob?.length) { return null }
  const bytes = Buffer.from(blob)
  let extension
  if (bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    extension = 'png'
  } else if (bytes.subarray(0, JPEG_SIGNATURE.length).equals(JPEG_SIGNATURE)) {
    extension = 'jpg'
  } else if (bytes.subarray(0, 6).toString() === '<html>' && bytes.includes('<title>404 Not Found</title>')) {
    return null
  } else {
    throw new Error('Unsupported question image format')
  }

  const digest = createHash('sha256').update(bytes).digest('hex')
  const filename = `${digest}.${extension}`
  const prefix = digest.slice(0, 2)
  if (!exported.has(filename)) {
    const path = join(directory, prefix, filename)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, bytes)
    exported.add(filename)
  }
  return `/${IMAGE_DIRECTORY}/${prefix}/${filename}`
}

async function generate (databasePath, catalogPath) {
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
  if (catalog.code !== 0 || !Array.isArray(catalog.data?.trees) || !catalog.data.trees.length) {
    throw new Error('Expected a catalog export containing data.trees')
  }

  const database = new DatabaseSync(databasePath, { readOnly: true })
  let server
  let imageDirectory
  let requestError
  try {
    const questionsBySection = new Map()
    const questionIds = new Map()
    const rows = database.prepare('SELECT id, tk, tid, diff, uid FROM question ORDER BY id')
    for (const { id, tk, tid, diff, uid } of rows.iterate()) {
      const key = `${tk}/${tid}`
      const name = `${tid}${diff}${uid}`
      if (!questionsBySection.has(key)) {
        questionsBySection.set(key, [])
      }
      questionsBySection.get(key).push(name)
      if (questionIds.has(name)) {
        throw new Error(`Duplicate question name: ${name}`)
      }
      questionIds.set(name, id)
    }
    if (!questionIds.size) {
      throw new Error('The question table is empty')
    }
    const findQuestion = database.prepare(
      'SELECT tk, diff, answer, img0, img1, img2, img3, img4, img5 FROM question WHERE id = ?'
    )
    imageDirectory = mkdtempSync(join(tmpdir(), 'mathe-question-images-'))
    const exported = new Set()
    const missingImages = new Set()

    server = createServer((request, response) => {
      const { pathname, searchParams } = new URL(request.url, 'http://localhost')
      response.setHeader('Content-Type', 'application/json')
      try {
        if (pathname === '/api/clist') {
          response.end(JSON.stringify(catalog))
        } else if (pathname === '/api/qlist') {
          const key = `${searchParams.get('tk')}/${searchParams.get('tid')}`
          const names = questionsBySection.get(key) || []
          const page = Number(searchParams.get('page') || 1)
          const size = Number(searchParams.get('per') || 5)
          const offset = (page - 1) * size
          const list = names.slice(offset, offset + size)
          response.end(JSON.stringify({ code: 0, data: { list, total: names.length, length: list.length } }))
        } else if (pathname === '/api/question') {
          const name = searchParams.get('name')
          if (!questionIds.has(name)) {
            throw new Error(`Question not found: ${name}`)
          }
          const { tk, diff, answer, ...blobs } = findQuestion.get(questionIds.get(name))
          const images = IMAGE_COLUMNS.map((column) => {
            const image = exportImage(blobs[column], imageDirectory, exported)
            if (!image) { missingImages.add(`${name}/${column}`) }
            return image
          })
          response.end(JSON.stringify({ code: 0, data: { tk, diff, answer, images } }))
        } else {
          response.writeHead(404).end()
        }
      } catch (error) {
        requestError ||= error
        response.writeHead(500).end()
      }
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')

    const noProxy = [process.env.no_proxy || process.env.NO_PROXY, '127.0.0.1'].filter(Boolean).join(',')
    const child = spawn(process.execPath, [
      '--openssl-legacy-provider', require.resolve('nuxt-edge/bin/nuxt.js'), 'generate', '--fail-on-error'
    ], {
      stdio: 'inherit',
      env: {
        ...process.env,
        MATHE_CONTENT_API_URL: `http://127.0.0.1:${server.address().port}/`,
        no_proxy: noProxy,
        NO_PROXY: noProxy
      }
    })
    const [code, signal] = await once(child, 'exit')
    if (requestError) { throw requestError }
    if (code !== 0) {
      throw new Error(`Nuxt generation failed (${signal || code})`)
    }
    cpSync(imageDirectory, join('dist', IMAGE_DIRECTORY), { recursive: true })
    process.stdout.write(`Exported ${exported.size} unique question images.\n`)
    if (missingImages.size) {
      process.stdout.write(`Question images missing in the source: ${missingImages.size}.\n`)
    }
  } finally {
    server?.close()
    database.close()
    if (imageDirectory) {
      rmSync(imageDirectory, { recursive: true, force: true })
    }
  }
}

const [databasePath, catalogPath] = process.argv.slice(2)
if (!databasePath || !catalogPath) {
  process.stderr.write('Usage: yarn generate:sqlite /path/to/mathe.db /path/to/clist.json\n')
  process.exitCode = 1
} else {
  generate(databasePath, catalogPath).catch((error) => {
    process.stderr.write(`${error.message}\n`)
    process.exitCode = 1
  })
}
