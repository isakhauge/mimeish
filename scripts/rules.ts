/**
 * The rules that decide which answer the library gives when the sources
 * disagree. data/README.md explains them; keep the two in step.
 */
import { lookup as published } from 'mimeish-0.0.5'
import {
  parseField,
  parseRegistry,
  readFields,
  readMimeDb,
  readRegistry,
  type IanaRecord,
} from './sources.ts'

/** The rule picks the type of another format here */
const TYPE_EXCEPTIONS: Record<string, string> = {
  // A .cbz is a ZIP file. mime-db lists it under the type for RAR comics
  cbz: 'application/vnd.comicbook+zip',
  // MIPC and SIPC are two medical formats that are stored in HDF5 files
  h5: 'application/vnd.hdfgroup.hdf5',
}

/** Type to extension, where 0.0.5 did not do what its README said */
const EXTENSION_EXCEPTIONS: Record<string, string> = {
  // The README promises txt, and 0.0.5 gave conf
  'text/plain': 'txt',
}

export interface Resolved {
  registry: Map<string, IanaRecord>
  /** Every type that a source knows */
  types: string[]
  /** Type to every extension that a source gives it, mime-db first */
  claims: Map<string, string[]>
  /** Extension to the type that lookup.mime() answers */
  typeOf: Map<string, string>
  /** Type to the extension that lookup.extension() answers */
  extensionOf: Map<string, string>
}

const subtype = (type: string) => type.slice(type.indexOf('/') + 1)

const isMedia = (type: string) => /^(?:audio|image|video)\//.test(type)

/**
 * audio/x-flac and audio/flac are two names for one format, and so are
 * text/yaml and application/yaml. video/x-smv and audio/smv are not.
 */
const sameFormat = (a: string, b: string) =>
  formatName(a) === formatName(b) &&
  (a.split('/')[0] === b.split('/')[0] || !isMedia(a) || !isMedia(b))

const formatName = (type: string) =>
  subtype(type)
    .replace(/^(?:x-|vnd\.)+/, '')
    .replace(/\+.*$/, '')

export function resolve(): Resolved {
  const registry = new Map(
    parseRegistry(readRegistry()).map((record) => [record.type, record]),
  )
  const mimeDb = readMimeDb()
  const claims = new Map([...mimeDb].map(([type, list]) => [type, [...list]]))
  for (const [type, field] of Object.entries(readFields())) {
    const list = claims.get(type) ?? []
    claims.set(type, [...new Set([...list, ...parseField(field)])])
  }
  const types = [...new Set([...registry.keys(), ...mimeDb.keys()])].sort()

  const candidates = new Map<string, string[]>()
  for (const [type, list] of claims) {
    for (const extension of list) {
      candidates.set(extension, [...(candidates.get(extension) ?? []), type])
    }
  }

  const succeeds = (type: string, old: string) =>
    registry.get(old)?.replacedBy === type ||
    (registry.has(type) && !registry.has(old) && sameFormat(type, old))

  const typeOf = new Map<string, string>()
  for (const [extension, all] of candidates) {
    // An IANA form alone does not take an extension from a type in mime-db,
    // unless it is the registered name of that type, or that type is obsolete
    const known = all.filter((type) => mimeDb.get(type)?.includes(extension))
    const allowed = known.some((type) => !registry.get(type)?.obsolete)
      ? all.filter(
          (type) =>
            known.includes(type) || known.some((old) => succeeds(type, old)),
        )
      : all
    const before = published.mime(`file.${extension}`)
    const merits = (type: string) => [
      type !== 'application/octet-stream',
      !registry.get(type)?.obsolete,
      registry.has(type),
      !subtype(type).startsWith('x-'),
      type === before || (!!before && succeeds(type, before)),
      subtype(type) === extension,
      !/^(?:vnd|prs)\./.test(subtype(type)),
      !type.includes('+'),
    ]
    const compare = (a: string, b: string) => {
      const [left, right] = [merits(a), merits(b)]
      const first = left.findIndex((merit, index) => merit !== right[index])
      if (first >= 0) return left[first] ? -1 : 1
      return a.length - b.length || (a < b ? -1 : 1)
    }
    typeOf.set(
      extension,
      TYPE_EXCEPTIONS[extension] ?? allowed.sort(compare)[0],
    )
  }

  const extensionOf = new Map<string, string>()
  for (const [type, list] of claims) {
    if (!list.length) continue
    const before = published.extension(type)
    const kept = [EXTENSION_EXCEPTIONS[type], before, subtype(type)]
    extensionOf.set(
      type,
      kept.find((extension) => extension && list.includes(extension)) ??
        list[0],
    )
  }

  return { registry, types, claims, typeOf, extensionOf }
}
