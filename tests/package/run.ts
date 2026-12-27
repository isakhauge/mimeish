/**
 * Use the packed package as a user would, beside the published 0.0.5:
 * in Node, in TypeScript and in real browsers.
 *
 * Run after a build, via: bun run test:package [chromium] [firefox] [webkit]
 */
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import * as playwright from 'playwright'
import { resolve } from '../../scripts/rules.ts'
import { compare } from '../compare.ts'

const root = path.resolve(import.meta.dirname, '../..')
const user = mkdtempSync(path.join(tmpdir(), 'mimeish-user-'))
const modules = path.join(user, 'node_modules')

const run = (command: string, ...args: string[]) =>
  execFileSync(command, args, { cwd: user, encoding: 'utf8' })

function check(name: string, actual: unknown, expected: unknown) {
  const ok = isDeepStrictEqual(actual, expected)
  if (!ok) process.exitCode = 1
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`)
  if (!ok) console.log({ actual, expected })
}

const { types, typeOf } = resolve()
const extensions = [...typeOf.keys()]
const listed = JSON.parse(
  readFileSync(path.join(root, 'tests/changes-since-0.0.5.json'), 'utf8'),
)
const expected = {
  mime: { answered: 1201, changes: listed.mime },
  extension: { answered: 961, changes: listed.extension },
}

try {
  // Install both versions
  execFileSync('npm', ['pack', '--silent', '--pack-destination', user], {
    cwd: root,
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  mkdirSync(path.join(modules, 'mimeish'), { recursive: true })
  const { version } = JSON.parse(
    readFileSync(path.join(root, 'package.json'), 'utf8'),
  )
  run(
    'tar',
    '-xzf',
    `mimeish-${version}.tgz`,
    '-C',
    'node_modules/mimeish',
    '--strip-components=1',
  )
  cpSync(
    path.join(root, 'node_modules/mimeish-0.0.5'),
    path.join(modules, 'mimeish-0.0.5'),
    { recursive: true, dereference: true },
  )
  cpSync(path.join(import.meta.dirname, 'user'), user, { recursive: true })

  // Node, by import, by require and by the file path that 0.0.5 allowed
  check(
    'node',
    JSON.parse(run('node', 'user.mjs')),
    Array(3).fill(['text/plain', 'json']),
  )

  // TypeScript, with both ways to find a package
  const tsc = path.join(root, 'node_modules/typescript/bin/tsc')
  for (const [module, resolution] of [
    ['esnext', 'bundler'],
    ['nodenext', 'nodenext'],
  ]) {
    let output = ''
    try {
      const flags = `--noEmit --strict --target es2022 --types`.split(' ')
      const kind = ['--module', module, '--moduleResolution', resolution]
      output = run('node', tsc, ...flags, '', ...kind, 'user.ts')
    } catch (error) {
      output = String((error as { stdout?: string }).stdout ?? error)
    }
    check(`types, ${resolution}`, output, '')
  }

  // Browsers
  const page = `<!doctype html><script type="importmap">{"imports":{
    "mimeish": "/mimeish/dist/mimeish.js",
    "mimeish/lite": "/mimeish/dist/lite.js",
    "mimeish/registry": "/mimeish/dist/registry.js",
    "mimeish-0.0.5": "/mimeish-0.0.5/dist/mimeish.js"
  }}</script>`
  const server = createServer((request, response) => {
    if (request.url === '/') {
      response.setHeader('content-type', 'text/html')
      response.end(page)
    } else if (/^\/mimeish(-0\.0\.5)?\/dist\/\w+\.js$/.test(request.url!)) {
      response.setHeader('content-type', 'text/javascript')
      response.end(readFileSync(path.join(modules, request.url!)))
    } else {
      response.writeHead(404).end()
    }
  })
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  const { port } = server.address() as AddressInfo

  const names = process.argv.slice(2)
  for (const name of names.length ? names : ['chromium']) {
    const browser = await playwright[name as 'chromium'].launch({
      channel: name === 'chromium' ? process.env.CHROMIUM_CHANNEL : undefined,
    })
    try {
      const tab = await browser.newPage()
      const errors: string[] = []
      tab.on('pageerror', (error) => errors.push(error.message))
      await tab.goto(`http://127.0.0.1:${port}/`)
      const result = await tab.evaluate(
        async ({ compareSource, extensions, types }) => {
          const load = (name: string) => import(name)
          const [before, after, lite, registry] = await Promise.all([
            load('mimeish-0.0.5'),
            load('mimeish'),
            load('mimeish/lite'),
            load('mimeish/registry'),
          ])
          const compareInPage = new Function(`return ${compareSource}`)()
          return {
            ...compareInPage(before.lookup, after.lookup, extensions, types),
            // An upload, which is what a page most often needs this for
            upload: after.lookup.extension(
              new File(['{}'], 'x', { type: 'application/json' }).type,
            ),
            download: new Blob([], { type: after.lookup.mime('a.svg') }).type,
            lite: extensions.every((extension: string) =>
              [undefined, after.lookup.mime(`a.${extension}`)].includes(
                lite.lookup.mime(`a.${extension}`),
              ),
            ),
            liteIcon: lite.lookup.extension('image/png'),
            dropped: await new Promise((done) => {
              const transfer = new DataTransfer()
              transfer.items.add(new File([''], 'A.PNG', { type: 'image/png' }))
              transfer.items.add(new File([''], 'notes.md'))
              document.addEventListener('drop', (event) => {
                const files = [...event.dataTransfer!.files]
                const accepted = (accept: string) =>
                  files
                    .filter((file) => after.matches(file, accept))
                    .map(({ name }) => name)
                done([accepted('image/*'), accepted('text/markdown')])
              })
              document.dispatchEvent(
                new DragEvent('drop', { dataTransfer: transfer }),
              )
            }),
            size: registry.mediaTypes.size,
          }
        },
        { compareSource: compare.toString(), extensions, types },
      )
      const label = `${name} ${browser.version()}`
      check(
        label,
        { ...result, errors },
        {
          ...expected,
          upload: 'json',
          download: 'image/svg+xml',
          lite: true,
          liteIcon: 'png',
          dropped: [['A.PNG'], ['notes.md']],
          size: types.length,
          errors: [],
        },
      )
    } finally {
      await browser.close()
    }
  }
  server.close()
} finally {
  rmSync(user, { recursive: true, force: true })
}
