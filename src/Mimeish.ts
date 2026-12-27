import extensions from './data/extensions.ts'

/** Extension to MIME type */
let types: Map<string, string> | undefined
/** MIME type to its first extension */
const firsts = new Map<string, string>()

/** Unpack the data on the first lookup, so that an import costs nothing */
function load(): Map<string, string> {
  if (types) return types
  types = new Map()
  for (const block of extensions.split('\n\n')) {
    const [tree, ...rows] = block.split('\n')
    for (const row of rows) {
      const [name, first, ...others] = row.split(' ')
      const type = `${tree}/${name}`
      firsts.set(type, first.replace('*', ''))
      // A * says that the extension belongs to another type
      for (const extension of [first, ...others]) {
        if (extension[0] !== '*') types.set(extension, type)
      }
    }
  }
  return types
}

export const lookup = {
  mime(path: string): string | undefined {
    return load().get(path.split('.').pop()!)
  },
  extension(mimeType: string): string | undefined {
    load()
    return firsts.get(mimeType)
  },
}
