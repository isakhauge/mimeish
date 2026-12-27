export const lookup: {
  mime: (path: string) => string | undefined
  extension: (mime: string) => string | undefined
}

export namespace mimeish {
  export const lookup: {
    mime: (path: string) => string | undefined
    extension: (mime: string) => string | undefined
  }
}
