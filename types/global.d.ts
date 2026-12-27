import type { NamedFile } from './matches.d.ts'

export type { NamedFile }

export interface Lookup {
  /** The MIME type of a file name or path, by its extension */
  mime: (path: string) => string | undefined
  /** The best file extension of a MIME type, without a dot */
  extension: (mime: string) => string | undefined
  /** All file extensions of a MIME type, the best one first */
  extensions: (mime: string) => string[]
}

export const lookup: Lookup

/**
 * Does a file match the `accept` attribute of a file input? For files that
 * were dropped or pasted, which a browser does not check.
 *
 * It looks at the name and the type only. It is no safety check.
 * @example matches(file, 'image/*,.pdf')
 */
export const matches: (file: NamedFile, accept: string) => boolean

/** @deprecated Only a type, and never a value. Use `lookup`. */
export namespace mimeish {
  export const lookup: {
    mime: (path: string) => string | undefined
    extension: (mime: string) => string | undefined
  }
}
