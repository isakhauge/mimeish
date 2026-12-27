import type { Lookup, NamedFile } from './global.d.ts'

/**
 * The same as `lookup` from `mimeish`, but for common web types only. It gives
 * the same answer or none: `undefined`, or `[]` for `extensions`.
 */
export const lookup: Lookup

/**
 * The same as `matches` from `mimeish`. It gives `undefined` when only the full
 * version can tell, because the file or a type in `accept` is not a common one.
 */
export const matches: (file: NamedFile, accept: string) => boolean | undefined
