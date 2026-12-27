import { createLookup } from './createLookup.ts'
import { createMatches } from './createMatches.ts'
import extensions from './data/lite.ts'

export const lookup = /* @__PURE__ */ createLookup(extensions)
export const matches = /* @__PURE__ */ createMatches(lookup)
