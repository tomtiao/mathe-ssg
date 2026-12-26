import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { questionPagePath, subjectCodes } from '../shared/question-bank.mjs'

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

const PAGE_SIZE = 5

function exportQuestionBank (databasePath, catalogPath, directory) {
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
  if (catalog.code !== 0 || !Array.isArray(catalog.data?.trees) || !catalog.data.trees.length) {
    throw new Error('Expected a catalog export containing data.trees')
  }

  const sections = new Map()
  const routes = []
  for (const lesson of catalog.data.trees) {
    const subject = subjectCodes.get(lesson.name)
    if (!subject) { throw new Error(`Unsupported subject: ${lesson.name}`) }
    routes.push(`/lesson/${lesson.name}`)
    for (const chapter of lesson.data) {
      for (const section of chapter.children) {
        if (!/^[a-z0-9_-]+$/i.test(section.id)) {
          throw new Error(`Invalid section ID: ${section.id}`)
        }
        sections.set(`${subject}/${section.id}`, { lesson: lesson.name, id: section.id, questions: [] })
      }
    }
  }

  const exported = new Set()
  let missingImages = 0
  let questionCount = 0
  const dataDirectory = join(directory, 'data')
  const imageDirectory = join(directory, IMAGE_DIRECTORY)
  mkdirSync(dataDirectory)
  mkdirSync(imageDirectory)
  const database = new DatabaseSync(databasePath, { readOnly: true })
  try {
    const sql = 'SELECT tk, tid, diff, uid, answer, img0, img1, img2, img3, img4, img5 FROM question ORDER BY id'
    for (const { tk, tid, diff, uid, answer, ...blobs } of database.prepare(sql).iterate()) {
      const section = sections.get(`${tk}/${tid}`)
      if (!section) { throw new Error(`Question belongs to an unknown section: ${tk}/${tid}`) }
      const id = `${tid}${diff}${uid}`
      const images = IMAGE_COLUMNS.map((column) => {
        const image = exportImage(blobs[column], imageDirectory, exported)
        if (!image) { missingImages++ }
        return image
      })
      const options = images.slice(1, 5).map((src, index) => ({ src, correct: index + 1 === Number(answer) }))
      if (!options.some(option => option.correct)) { throw new Error(`Invalid answer for question ${id}`) }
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
  if (!questionCount) { throw new Error('The question table is empty') }

  writeFileSync(join(dataDirectory, 'catalog.json'), JSON.stringify(catalog.data))
  for (const [key, { lesson, id, questions }] of sections) {
    const totalPages = Math.max(1, Math.ceil(questions.length / PAGE_SIZE))
    const pageDirectory = join(dataDirectory, key)
    mkdirSync(pageDirectory, { recursive: true })
    for (let page = 1; page <= totalPages; page++) {
      const offset = (page - 1) * PAGE_SIZE
      routes.push(questionPagePath(lesson, id, page))
      writeFileSync(join(pageDirectory, `${page}.json`), JSON.stringify({
        totalPages,
        offset,
        questions: questions.slice(offset, offset + PAGE_SIZE)
      }))
    }
  }
  writeFileSync(join(directory, 'routes.json'), JSON.stringify(routes))
  process.stdout.write(`Exported ${questionCount} questions and ${exported.size} unique images.\n`)
  if (missingImages) { process.stdout.write(`Question images missing in the source: ${missingImages}.\n`) }
}

async function run (databasePath, catalogPath, dev) {
  const directory = mkdtempSync(join(tmpdir(), 'mathe-question-bank-'))
  try {
    exportQuestionBank(databasePath, catalogPath, directory)
    const command = dev ? 'dev' : 'generate'
    const child = spawn(process.execPath, [resolve('node_modules/nuxt/bin/nuxt.mjs'), command], {
      stdio: 'inherit',
      env: { ...process.env, MATHE_QUESTION_BANK_DIR: directory }
    })
    const signals = ['SIGINT', 'SIGTERM']
    const forward = signal => child.kill(signal)
    for (const signal of signals) { process.once(signal, forward) }
    try {
      const [code, signal] = await once(child, 'exit')
      if (dev && signal === 'SIGINT') { return }
      if (code !== 0) { throw new Error(`Nuxt ${command} failed (${signal || code})`) }
      if (!dev) {
        cpSync(join(directory, 'data'), join('.output/public', 'question-data'), { recursive: true })
        cpSync(join(directory, IMAGE_DIRECTORY), join('.output/public', IMAGE_DIRECTORY), { recursive: true })
      }
    } finally {
      for (const signal of signals) { process.removeListener(signal, forward) }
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
