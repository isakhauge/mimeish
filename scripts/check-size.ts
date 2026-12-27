/**
 * Print the size of each bundle and fail when one is over its gzip limit.
 * Raise a limit only on purpose.
 *
 * Run via: bun run build
 */
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const LIMITS = { mimeish: 16_000, lite: 4_000, registry: 17_000 }

for (const [name, limit] of Object.entries(LIMITS)) {
  const code = readFileSync(new URL(`../dist/${name}.js`, import.meta.url))
  const size = gzipSync(code, { level: 9 }).length
  if (/\bimport\b/.test(code.toString())) {
    throw new Error(`${name}.js needs another file`)
  }
  const over = size > limit
  if (over) process.exitCode = 1
  console.log(
    `${over ? 'FAIL' : 'ok  '} ${name}: ${code.length} B minified, ` +
      `${size} B gzipped, limit ${limit} B`,
  )
}
