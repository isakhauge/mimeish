import { describe, expect, it } from 'vite-plus/test'
import { lookup } from '../src/Mimeish.ts'

describe('Lookup', () => {
  it('should lookup mime type from extension', () => {
    expect(lookup.mime('file.json')).toBe('application/json')
  })

  it('should lookup extension from mime type', () => {
    expect(lookup.extension('application/json')).toBe('json')
  })

  it('should return undefined when there is no extension', () => {
    expect(lookup.mime('')).toBeUndefined()
  })

  // 0.0.5 answered with parts of Object.prototype here
  it.each(['constructor', 'toString', '__proto__'])(
    'should not know file.%s',
    (name) => {
      expect(lookup.mime(`file.${name}`)).toBeUndefined()
      expect(lookup.extension(name)).toBeUndefined()
    },
  )
})
