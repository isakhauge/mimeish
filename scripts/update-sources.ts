/**
 * Get the newest sources and rebuild src/data from them:
 *
 * 1. the IANA registry
 * 2. the registration page of each type that is new or changed since the last
 *    time, for its "File extension(s):" field (all pages with --all)
 * 3. the latest mime-db
 *
 * Run via: bun run data:update
 */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import {
  FIELDS_FILE,
  findField,
  parseRegistry,
  readFields,
  readRegistry,
  REGISTRY_FILE,
  registryDate,
  SOURCES_FILE,
} from './sources.ts'

const BASE = 'https://www.iana.org/assignments/media-types/'
// IANA answers 429 to more than a few requests at a time
const WORKERS = 3

const sleep = (seconds: number) =>
  new Promise((done) => setTimeout(done, seconds * 1000))

async function get(path: string): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(BASE + path)
    if (response.ok) return response.text()
    if (response.status !== 429 || attempt === 20) {
      throw new Error(`${response.status} for ${BASE + path}`)
    }
    await sleep(Number(response.headers.get('retry-after')) || 20)
  }
}

function run(...command: string[]) {
  const { status } = spawnSync(command[0], command.slice(1), {
    stdio: 'inherit',
  })
  if (status !== 0) throw new Error(`Failed: ${command.join(' ')}`)
}

const all = process.argv.includes('--all')
const stamps = new Map(
  parseRegistry(readRegistry()).map(({ type, stamp }) => [type, stamp]),
)
const xml = await get('media-types.xml')
const records = parseRegistry(xml)
const fields = all ? {} : readFields()

const known = new Set(records.map(({ type }) => type))
for (const type of Object.keys(fields)) {
  if (!known.has(type)) delete fields[type]
}

const queue = records.filter(
  ({ type, stamp, template }) =>
    template && (all || stamps.get(type) !== stamp),
)
console.log(`${queue.length} registration pages to read`)
await Promise.all(
  Array.from({ length: WORKERS }, async () => {
    for (let record = queue.pop(); record; record = queue.pop()) {
      const field = findField(await get(record.template!))
      if (field) fields[record.type] = field
      else delete fields[record.type]
    }
  }),
)

// Write only when every page has been read
writeFileSync(REGISTRY_FILE, xml)
const sorted = Object.fromEntries(
  Object.entries(fields).sort(([a], [b]) => (a < b ? -1 : 1)),
)
writeFileSync(FIELDS_FILE, `${JSON.stringify(sorted, null, 2)}\n`)

run('bun', 'add', '--dev', '--exact', 'mime-db@latest')
const mimeDb = await import('mime-db/package.json')
const hash = (text: string) => createHash('sha256').update(text).digest('hex')
const before = JSON.parse(readFileSync(SOURCES_FILE, 'utf8'))
const sources = {
  ...before,
  iana: {
    url: `${BASE}media-types.xml`,
    updated: registryDate(xml),
    retrieved: new Date().toISOString().slice(0, 10),
    sha256: hash(xml),
  },
  'mime-db': { version: mimeDb.version },
}
writeFileSync(SOURCES_FILE, `${JSON.stringify(sources, null, 2)}\n`)

run('bun', './scripts/build-data.ts')
