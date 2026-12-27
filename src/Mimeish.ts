import type { NamedFile } from '../types/matches.d.ts'
import { createLookup } from './createLookup.ts'
import { createMatches } from './createMatches.ts'
import extensions from './data/extensions.ts'

export const lookup = /* @__PURE__ */ createLookup(extensions)

const check = /* @__PURE__ */ createMatches(lookup)

// An extension that no source knows does not match
export const matches = (file: NamedFile, accept: string): boolean =>
  !!check(file, accept)
