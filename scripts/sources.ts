/**
 * Read the sources in data/iana and the mime-db package.
 * Nothing here uses the network; scripts/update-sources.ts does that.
 */
import { readFileSync } from 'node:fs'
import mimeDb from 'mime-db'

/** One record of the IANA media types registry */
export interface IanaRecord {
  /** Lower case, since media types are not case-sensitive */
  type: string
  /** Path of the registration page, relative to the registry */
  template?: string
  /** Changes when IANA changes the record */
  stamp: string
  obsolete: boolean
  replacedBy?: string
}

export const REGISTRY_FILE = new URL(
  '../data/iana/media-types.xml',
  import.meta.url,
)
export const FIELDS_FILE = new URL(
  '../data/iana/file-extensions.json',
  import.meta.url,
)

export const BROWSERS_FILE = new URL('../data/browsers.json', import.meta.url)
export const SOURCES_FILE = new URL('../data/sources.json', import.meta.url)

/** The date that IANA gives its registry */
export const registryDate = (xml: string): string =>
  xml.match(/<updated>([\d-]+)<\/updated>/)![1]

export function parseRegistry(xml: string): IanaRecord[] {
  const records: IanaRecord[] = []
  for (const [, tree, body] of xml.matchAll(
    /<registry id="([\w-]+)">(.*?)<\/registry>/gs,
  )) {
    for (const [, attributes, record] of body.matchAll(
      /<record([^>]*)>(.*?)<\/record>/gs,
    )) {
      // The name also holds the status: "smil (OBSOLETED in favor of …)"
      const [subtype, ...rest] = record
        .match(/<name>(.*?)<\/name>/s)![1]
        .replace(/<[^>]*>/g, ' ')
        .trim()
        .split(/\s+/)
      const status = rest.join(' ')
      const target = status.match(/in favor of ([\w.+/-]+)/)?.[1]
      records.push({
        type: `${tree}/${subtype}`.toLowerCase(),
        template: record.match(/<file type="template"[^>]*>(.*?)</)?.[1],
        stamp: attributes.trim(),
        obsolete: /OBSOLETE|DEPRECATED/.test(status),
        // IANA leaves the "application/" out once
        replacedBy: target?.includes('/')
          ? target.toLowerCase()
          : target && `${tree}/${target.toLowerCase()}`,
      })
    }
  }
  return records
}

/**
 * Find the "File extension(s):" field on a registration page. The pages are
 * free text, so this keeps the words as they are; parseField reads them.
 */
export function findField(page: string): string {
  const lines = page.split(/\r?\n/).map((line) => line.trim())
  const found: string[] = []
  lines.forEach((line, index) => {
    const match = line.match(
      /\bfile\s*(?:name\s*)?extensions?\s*(?:\(s\))?\s*:(.*)$/i,
    )
    if (!match) return
    let field = match[1].trim()
    const next = lines[index + 1] ?? ''
    if ((!field && !next.includes(':')) || field.endsWith(',')) {
      field += ` ${next}`
    }
    // Some pages have the whole list of additional information on one line
    field = field.replace(/(?:\d+[.)]\s*)?Macintosh.*$/i, '').trim()
    if (field) found.push(field)
  })
  return found.join(' | ')
}

const NOTHING =
  /^\W*(?:none|no|n\/?a|not|undefined|unknown|any|tbd|same|see)\b/i
const PROSE =
  /\b(?:the|to|for|in|is|are|of|as|with|by|be|used|this|that|files?|extensions?)\b/i
const NAME = '[A-Za-z0-9][A-Za-z0-9_-]*'
const MARKED = new RegExp(
  `(?:^|[\\s,;/|"'“‘])(?:\\*?\\.|["'“‘]\\*?\\.?)(${NAME})(?=$|[\\s,;/|"'”’]|\\.(?:$|\\s))`,
  'g',
)

/**
 * Read the extensions from a field. Those with a dot or in quotes always
 * count. Bare words count only in a list with commas, not in a sentence.
 * An extension with a dot in it, such as `.ccr.gz`, is left out, because a
 * lookup sees only the part after the last dot.
 */
export function parseField(field: string): string[] {
  const names = field.split(' | ').flatMap((part) => {
    const text = part
      .replace(/^file extension\(s\):/i, '')
      .replace(/\([^)]*\)/g, ' ')
      .trim()
    if (NOTHING.test(text)) return []
    const marked = [...text.matchAll(MARKED)]
      .map((match) => match[1])
      .filter((name) => !PROSE.test(name))
    if (marked.length) return marked
    const words = text
      .replace(/\.$/, '')
      .split(/\s+(?:or|and)\s+|\s*[,;/|]\s*/)
      .filter(Boolean)
    const isList =
      !PROSE.test(text) &&
      words.every((word) => new RegExp(`^${NAME}$`).test(word))
    return isList ? words : []
  })
  return [...new Set(names.map((name) => name.toLowerCase()))]
}

export const readRegistry = (): string => readFileSync(REGISTRY_FILE, 'utf8')

export const readFields = (): Record<string, string> =>
  JSON.parse(readFileSync(FIELDS_FILE, 'utf8'))

/** Type to extensions, as mime-db lists them */
export const readMimeDb = (): Map<string, readonly string[]> =>
  new Map(
    Object.entries(mimeDb).map(([type, entry]) => [
      type.toLowerCase(),
      entry.extensions ?? [],
    ]),
  )

/** For each browser: type to extensions, the one it prefers first */
export const readBrowsers = (): Record<string, Record<string, string[]>> =>
  JSON.parse(readFileSync(BROWSERS_FILE, 'utf8'))

/** The strings of a C++ list such as `{"image/jpeg", "jpg,jpeg", "JPEG"},` */
function parseTable(
  code: string,
  start: string,
  end: string,
  names: Record<string, string> = {},
): Record<string, string[]> {
  const table: Record<string, string[]> = {}
  const body = code
    .split(start)[1]
    ?.split(end)[0]
    .replace(/^#.*|\/\/.*/gm, '')
  for (const [, type, list] of (body ?? '').matchAll(
    /\{((?:\s*"[^"]*")+|\w+),\s*"([^"]*)"(?:,\s*"[^"]*")?\}/g,
  )) {
    const name = type.includes('"') ? type.replace(/["\s]/g, '') : names[type]
    if (!name) throw new Error(`No type for ${type}`)
    table[name] = [...new Set([...(table[name] ?? []), ...list.split(',')])]
  }
  if (Object.keys(table).length < 50) throw new Error(`Cannot read ${start}`)
  return table
}

export function parseFirefox(code: string, header: string) {
  const names = Object.fromEntries(
    [...header.matchAll(/#define\s+(\w+)\s+(?:\\\s*)?"([^"]+)"/g)].map(
      ([, name, type]) => [name, type],
    ),
  )
  return parseTable(code, 'extraMimeEntries[] = {', '};', names)
}

export const parseChromium = (code: string) =>
  parseTable(code, 'kPrimaryMappings[] = {', '// Finds mime type')
