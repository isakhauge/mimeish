import type { Lookup } from './global.d.ts'

/**
 * The same as `lookup` from `mimeish`, but for common web types only. It gives
 * the same answer or none: `undefined`, or `[]` for `extensions`.
 */
export const lookup: Lookup
