import registry from './data/registry.ts'
import type { MediaType } from '../types/registry.d.ts'

function unpack(): Map<string, MediaType> {
  const types = new Map<string, MediaType>()
  for (const block of registry.split('\n\n')) {
    const [tree, ...rows] = block.split('\n')
    for (const row of rows) {
      const [name, status = ''] = row.split(' ')
      const obsolete = status[0] === '!'
      types.set(`${tree}/${name}`, {
        registered: status !== '?',
        obsolete,
        replacedBy: (obsolete && status.slice(1)) || undefined,
      })
    }
  }
  return types
}

export const mediaTypes: ReadonlyMap<string, MediaType> =
  /* @__PURE__ */ unpack()
