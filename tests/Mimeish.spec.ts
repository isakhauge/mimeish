import { describe, it, expect } from 'vite-plus/test'
import { lookup } from '../src/Mimeish.ts'
import mime from 'mime.json'

describe('Lookup', () => {
  it('should lookup mime type from extension', () => {
    const ext = 'json'
    const expected = mime[ext]
    const actual = lookup.mime(`file.${ext}`)
    expect(actual).toBe(expected)
  })
  it('should lookup extension from mime type', () => {
    const mimeType = 'application/json'
    const expected = 'json'
    const actual = lookup.extension(mimeType)
    expect(actual).toBe(expected)
  })
  it('should return undefined when there is no extension', () => {
    expect(lookup.mime('')).toBeUndefined()
  })
})
