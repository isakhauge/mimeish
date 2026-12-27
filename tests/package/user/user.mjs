import { createRequire } from 'node:module'
import { lookup } from 'mimeish'
import * as byPath from 'mimeish/dist/mimeish.js'

const byRequire = createRequire(import.meta.url)('mimeish')

console.log(
  JSON.stringify(
    [lookup, byPath.lookup, byRequire.lookup].map(({ mime, extension }) => [
      mime('file.txt'),
      extension('application/json'),
    ]),
  ),
)
