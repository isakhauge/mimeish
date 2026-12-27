import { describe, expect, it } from 'vite-plus/test'
import { lookup } from '../src/Mimeish.ts'

describe('Lookup', () => {
  it('should lookup mime type from extension', () => {
    expect(lookup.mime('file.json')).toBe('application/json')
  })

  it('should lookup extension from mime type', () => {
    expect(lookup.extension('application/json')).toBe('json')
  })

  it('should do what the README says', () => {
    expect(lookup.mime('file.txt')).toBe('text/plain')
    expect(lookup.extension('text/plain')).toBe('txt')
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

  it('should not care about case', () => {
    expect(lookup.mime('IMG_0001.JPG')).toBe('image/jpeg')
    expect(lookup.extension('Application/JSON')).toBe('json')
  })

  it('should ignore the parameters of a mime type', () => {
    expect(lookup.extension('application/json; charset=utf-8')).toBe('json')
    expect(lookup.extension('application/json;charset=utf-8')).toBe('json')
  })

  it('should give all extensions, the best one first', () => {
    expect(lookup.extensions('image/jpeg')).toEqual(['jpg', 'jpeg', 'jpe'])
    expect(lookup.extensions('Text/HTML; charset=utf-8')[0]).toBe('html')
    // .xml itself belongs to text/xml
    expect(lookup.extensions('application/xml')).toContain('xml')
    expect(lookup.extensions('text/nope')).toEqual([])
    expect(lookup.extensions('')).toEqual([])
  })

  it('should not share its list with the caller', () => {
    lookup.extensions('image/jpeg').length = 0
    expect(lookup.extension('image/jpeg')).toBe('jpg')
  })
})
