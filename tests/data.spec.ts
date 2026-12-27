import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vite-plus/test'
import mimeDb from 'mime-db'
import mimeDbPackage from 'mime-db/package.json'
import sources from '../data/sources.json'
import { build } from '../scripts/build-data.ts'
import { EXTENSION_EXCEPTIONS, resolve } from '../scripts/rules.ts'
import {
  findField,
  parseField,
  readBrowsers,
  readFields,
  readRegistry,
  registryDate,
} from '../scripts/sources.ts'
import { lookup } from '../src/Mimeish.ts'
import { mediaTypes } from '../src/registry.ts'

const xml = readRegistry()
const fields = readFields()
const { claims, types } = resolve()

/** The types in the registry, read in another way than the build does */
const registered = xml
  .split('<registry id="')
  .slice(1)
  .flatMap((part) => {
    const tree = part.slice(0, part.indexOf('"'))
    return [...part.matchAll(/<record[^]*?<name>([^\s<]+)/g)].map((match) =>
      `${tree}/${match[1]}`.toLowerCase(),
    )
  })

describe('the sources', () => {
  it('are the versions that data/sources.json names', () => {
    const hash = createHash('sha256').update(xml).digest('hex')
    expect(hash).toBe(sources.iana.sha256)
    expect(registryDate(xml)).toBe(sources.iana.updated)
    expect(mimeDbPackage.version).toBe(sources['mime-db'].version)
  })

  it('give the files in src/data', () => {
    for (const [name, content] of Object.entries(build())) {
      const file = new URL(`../src/data/${name}`, import.meta.url)
      expect(readFileSync(file, 'utf8') === content, name).toBe(true)
    }
  })
})

describe('the list of types', () => {
  it('has every type in the IANA registry', () => {
    expect(registered.length).toBe(xml.match(/<record[ >]/g)!.length)
    expect(
      registered.filter((type) => !mediaTypes.get(type)?.registered),
    ).toEqual([])
  })

  it('has every type in mime-db', () => {
    expect(Object.keys(mimeDb).filter((type) => !mediaTypes.has(type))).toEqual(
      [],
    )
  })

  it('has no other types', () => {
    const known = new Set([...registered, ...Object.keys(mimeDb)])
    expect([...mediaTypes.keys()].filter((type) => !known.has(type))).toEqual(
      [],
    )
    expect(mediaTypes.size).toBe(known.size)
    expect(mediaTypes.size).toBe(types.length)
  })

  it('names only known types as a replacement', () => {
    const replacements = [...mediaTypes.values()].flatMap(
      ({ replacedBy }) => replacedBy ?? [],
    )
    expect(replacements.length).toBeGreaterThan(10)
    for (const type of replacements) {
      expect(mediaTypes.get(type)?.obsolete, type).toBe(false)
    }
  })
})

describe('the extensions', () => {
  const pairs = [...claims].flatMap(([type, list]) =>
    list.map((extension): [string, string] => [type, extension]),
  )

  it('have an answer for every extension in a source', () => {
    for (const [type, extension] of pairs) {
      const answer = lookup.mime(`file.${extension}`)
      expect(answer, `${type} ${extension}`).toBeDefined()
      expect(claims.get(answer!), `${answer} ${extension}`).toContain(extension)
    }
  })

  it('have an answer for every type with an extension', () => {
    for (const [type, list] of claims) {
      const answer = lookup.extension(type)
      const all = lookup.extensions(type)
      expect([...all].sort(), type).toEqual([...list].sort())
      expect(all[0], type).toBe(answer)
      if (list.length) expect(list, type).toContain(answer)
      else expect(answer, type).toBeUndefined()
    }
  })

  it('come first as in Firefox, then as in Chromium', () => {
    const { firefox, chromium } = readBrowsers()
    let checked = 0
    for (const [type, list] of Object.entries({ ...chromium, ...firefox })) {
      const possible = list.filter((name) => claims.get(type)?.includes(name))
      if (type === 'application/octet-stream' || !possible.length) continue
      if (type in EXTENSION_EXCEPTIONS) continue
      expect(lookup.extension(type), type).toBe(possible[0])
      checked++
    }
    expect(checked).toBeGreaterThan(70)
  })

  it('are all written in mime-db or on the IANA page of the type', () => {
    for (const [type, extension] of pairs) {
      const listed = mimeDb[type]?.extensions?.includes(extension)
      const written = fields[type]?.toLowerCase().includes(extension)
      expect(listed || written, `${type} ${extension}`).toBe(true)
    }
  })

  it('never belong to an obsolete type when another one is left', () => {
    for (const [, extension] of pairs) {
      const answer = lookup.mime(`file.${extension}`)!
      if (!mediaTypes.get(answer)!.obsolete) continue
      const others = pairs.filter(
        ([type, other]) =>
          other === extension && !mediaTypes.get(type)!.obsolete,
      )
      expect(others, `${answer} ${extension}`).toEqual([])
    }
  })
})

describe('the reading of an IANA page', () => {
  it.each([
    ['3. File extension(s): .typ', ['typ']],
    ['3. File extension(s): *.scn *.escn', ['scn', 'escn']],
    ['File extension(s): "geml", "gemlhistory"', ['geml', 'gemlhistory']],
    ['File extension(s): jpg, JPEG or jpe', ['jpg', 'jpeg', 'jpe']],
    ['File extension(s): .hdf (common), .h4', ['hdf', 'h4']],
    ['File extension(s):\n.provn', ['provn']],
    ['File extension(s): .a,\n.b', ['a', 'b']],
    ['File extension(s): .td 3. Macintosh file type code: x', ['td']],
    ['File extensions used for HJIF files', []],
    ['File extension(s): Haptic files for HJIF: .hjif', ['hjif']],
    ['File extension(s): .ccr.gz', []],
    ['File extension(s): project.godot (whole filename match)', []],
    ['File extension(s): None', []],
    ['File extension(s): N/A', []],
    ['File extension(s): do not apply', []],
    ['File extension(s): Files do not require an "extension".', []],
    ['File extension(s):\nMacintosh file type code: TEXT', []],
  ])('%j gives %j', (page, expected) => {
    expect(parseField(findField(page))).toEqual(expected)
  })
})

describe('well-known answers', () => {
  // The JavaScript, JSON, HTML and XML types are those that the WHATWG MIME
  // Sniffing standard uses. The rest are the names that IANA has registered.
  it.each([
    ['js', 'text/javascript'],
    ['mjs', 'text/javascript'],
    ['json', 'application/json'],
    ['html', 'text/html'],
    ['xml', 'text/xml'],
    ['css', 'text/css'],
    ['svg', 'image/svg+xml'],
    ['png', 'image/png'],
    ['jpg', 'image/jpeg'],
    ['webp', 'image/webp'],
    ['avif', 'image/avif'],
    ['jxl', 'image/jxl'],
    ['heic', 'image/heic'],
    ['mp3', 'audio/mpeg'],
    ['flac', 'audio/flac'],
    ['wav', 'audio/wav'],
    ['mp4', 'video/mp4'],
    ['mts', 'video/mp2t'],
    ['webm', 'video/webm'],
    ['mkv', 'video/matroska'],
    ['woff2', 'font/woff2'],
    ['wasm', 'application/wasm'],
    ['webmanifest', 'application/manifest+json'],
    ['yaml', 'application/yaml'],
    ['md', 'text/markdown'],
    ['csv', 'text/csv'],
    ['txt', 'text/plain'],
    ['pdf', 'application/pdf'],
    ['zip', 'application/zip'],
    ['gz', 'application/gzip'],
    ['bin', 'application/octet-stream'],
    [
      'docx',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  ])('.%s is %s', (extension, type) => {
    expect(lookup.mime(`file.${extension}`)).toBe(type)
    expect(mediaTypes.get(type)?.obsolete).toBe(false)
  })
})

describe('well-known extensions', () => {
  it.each([
    ['image/jpeg', 'jpg'],
    ['text/html', 'html'],
    ['audio/mpeg', 'mp3'],
    ['audio/mp4', 'm4a'],
    ['video/quicktime', 'mov'],
    ['video/mpeg', 'mpeg'],
    ['application/vnd.ms-excel', 'xls'],
    ['application/vnd.ms-powerpoint', 'ppt'],
    ['application/msword', 'doc'],
    ['application/postscript', 'ps'],
    ['application/xml', 'xml'],
    ['application/mp4', 'mp4'],
    ['application/octet-stream', 'bin'],
    ['text/markdown', 'md'],
    ['video/3gpp', '3gp'],
    ['audio/3gpp', '3gp'],
    ['video/3gpp2', '3g2'],
    ['application/onenote', 'onepkg'],
    ['application/sieve', 'sieve'],
    ['image/x-pict', 'pct'],
    ['text/stylus', 'styl'],
    ['text/troff', 'man'],
    ['application/x-texinfo', 'texi'],
    ['application/x-pilot', 'pdb'],
    ['application/x-msmetafile', 'emz'],
  ])('%s is .%s', (type, extension) => {
    expect(lookup.extension(type)).toBe(extension)
  })
})
