const { spawn } = require('node:child_process')
const { once } = require('node:events')
const { readFileSync } = require('node:fs')
const { createServer } = require('node:http')
const { DatabaseSync } = require('node:sqlite')

const IMAGE_COLUMNS = ['img0', 'img1', 'img2', 'img3', 'img4', 'img5']

async function generate (databasePath, catalogPath) {
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
  if (catalog.code !== 0 || !Array.isArray(catalog.data?.trees) || !catalog.data.trees.length) {
    throw new Error('Expected a catalog export containing data.trees')
  }

  const database = new DatabaseSync(databasePath, { readOnly: true })
  let server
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
          const question = findQuestion.get(questionIds.get(name))
          for (const column of IMAGE_COLUMNS) {
            question[column] = Buffer.from(question[column]).toString('base64')
          }
          response.end(JSON.stringify({ code: 0, data: question }))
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
  } finally {
    server?.close()
    database.close()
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
