import type { Lookup } from '../types/global.d.ts'

/** Make a lookup from the data that scripts/build-data.ts packs */
export function createLookup(data: string): Lookup {
  /** Extension to MIME type */
  let types: Map<string, string> | undefined
  /** MIME type to its extensions, the best one first */
  const lists = new Map<string, string[]>()

  /** Unpack the data on the first lookup, so that an import costs nothing */
  function load(): Map<string, string> {
    if (types) return types
    types = new Map()
    for (const block of data.split('\n\n')) {
      const [tree, ...rows] = block.split('\n')
      for (const row of rows) {
        const [name, ...marked] = row.split(' ')
        const type = `${tree}/${name}`
        // A * says that the extension belongs to another type
        for (const extension of marked) {
          if (extension[0] !== '*') types.set(extension, type)
        }
        lists.set(
          type,
          marked.map((extension) => extension.replace('*', '')),
        )
      }
    }
    return types
  }

  const lookup: Lookup = {
    mime(path: string): string | undefined {
      return load().get(path.split('.').pop()!.toLowerCase())
    },
    extension(mimeType: string): string | undefined {
      return lookup.extensions(mimeType)[0]
    },
    extensions(mimeType: string): string[] {
      load()
      // "Text/HTML; charset=utf-8" is text/html. Not every caller has a type, and
      // 0.0.5 did not throw on undefined
      const type = String(mimeType).split(';')[0].trim().toLowerCase()
      // A copy, so that a caller can change it
      return [...(lists.get(type) ?? [])]
    },
  }

  return lookup
}
