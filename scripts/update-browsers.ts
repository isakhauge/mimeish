/**
 * Get the tables in which Firefox and Chromium keep the extension that they
 * give to a download of a type. They change seldom, and a change here changes
 * answers of the library, so data:update leaves them alone.
 *
 * Run via: bun run data:browsers, then bun run data:build
 */
import { readFileSync, writeFileSync } from 'node:fs'
import {
  BROWSERS_FILE,
  parseChromium,
  parseFirefox,
  SOURCES_FILE,
} from './sources.ts'

async function get(url: string): Promise<string> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} for ${url}`)
  return response.text()
}

// To renew the tables, put in newer commits
const firefox = {
  repository: 'mozilla-firefox/firefox',
  commit: '6f872a217bf48f8454a98cf4b7bd0a7b5c3248db',
  date: '2026-12-21',
}
const chromium = {
  repository: 'chromium/chromium',
  commit: '898113e55a69f2fcedbf142f770656cdeb1b4d90',
  date: '2026-11-30',
}

const read = (
  { repository, commit }: { repository: string; commit: string },
  path: string,
) => get(`https://raw.githubusercontent.com/${repository}/${commit}/${path}`)

const [code, header, chromiumCode] = await Promise.all([
  read(firefox, 'uriloader/exthandler/nsExternalHelperAppService.cpp'),
  read(firefox, 'netwerk/mime/nsMimeTypes.h'),
  read(chromium, 'net/base/mime_util.cc'),
])

const browsers = {
  firefox: parseFirefox(code, header),
  chromium: parseChromium(chromiumCode),
}
writeFileSync(BROWSERS_FILE, `${JSON.stringify(browsers, null, 2)}\n`)

const sources = JSON.parse(readFileSync(SOURCES_FILE, 'utf8'))
Object.assign(sources, { firefox, chromium })
writeFileSync(SOURCES_FILE, `${JSON.stringify(sources, null, 2)}\n`)
