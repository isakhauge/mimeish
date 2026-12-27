import { lookup, type mimeish } from 'mimeish'
import { mediaTypes, type MediaType } from 'mimeish/registry'

export const type: string | undefined = lookup.mime('file.txt')
export const extension: string | undefined = lookup.extension('text/plain')
export const all: string[] = lookup.extensions('text/plain')
export const status: MediaType | undefined = mediaTypes.get('text/plain')
// 0.0.5 declared this name too
export type Mime = typeof mimeish.lookup.mime

// @ts-expect-error The path must be a string
lookup.mime(1)
