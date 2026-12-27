export interface Lookup {
  /** The MIME type of a file name or path, by its extension */
  mime: (path: string) => string | undefined
  /** The best file extension of a MIME type, without a dot */
  extension: (mime: string) => string | undefined
  /** All file extensions of a MIME type, the best one first */
  extensions: (mime: string) => string[]
}

export const lookup: Lookup

/** @deprecated Only a type, and never a value. Use `lookup`. */
export namespace mimeish {
  export const lookup: {
    mime: (path: string) => string | undefined
    extension: (mime: string) => string | undefined
  }
}
