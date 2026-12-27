import { describe, expect, expectTypeOf, it } from 'vite-plus/test'
import { resolve } from '../scripts/rules.ts'
import * as lite from '../src/lite.ts'
import * as full from '../src/Mimeish.ts'
import type * as declaredLite from '../types/lite.d.ts'
import type * as declared from '../types/global.d.ts'

const file = (name: string, type = '') => ({ name, type })

describe.each([
  ['mimeish', full.matches],
  ['mimeish/lite', lite.matches],
])('matches in %s', (_name, matches) => {
  it.each([
    // An empty accept takes everything
    ['', 'a.png', 'image/png', true],
    [' , ', 'a.png', 'image/png', true],
    // Extensions
    ['.png', 'a.png', 'image/png', true],
    ['.PNG', 'a.png', '', true],
    ['.png', 'A.PNG', '', true],
    ['.jpg', 'a.jpeg', 'image/jpeg', false],
    ['.tar.gz', 'a.tar.gz', '', true],
    ['.tar.gz', 'a.gz', '', false],
    ['.png', 'png', '', false],
    // Groups
    ['image/*', 'a.png', 'image/png', true],
    ['IMAGE/*', 'a.png', 'image/png', true],
    ['image/*', 'a.mp4', 'video/mp4', false],
    ['audio/*', 'a.mp3', 'audio/mpeg', true],
    ['video/*', 'a.mov', 'video/quicktime', true],
    ['image/*', 'pasted', 'image/png', true],
    // Exact types
    ['application/pdf', 'a.pdf', 'application/pdf', true],
    ['Application/PDF', 'a.pdf', 'application/pdf', true],
    ['application/pdf', 'a.png', 'image/png', false],
    ['text/plain', 'a.txt', 'text/plain;charset=utf-8', true],
    // A list with spaces
    [' .doc , image/* ', 'a.png', 'image/png', true],
    [' .doc , image/* ', 'a.doc', '', true],
    [' .doc , image/* ', 'a.pdf', 'application/pdf', false],
    // No type: the name decides
    ['text/markdown', 'a.md', '', true],
    ['image/*', 'a.JPG', '', true],
    ['image/*', 'a.pdf', '', false],
    ['image/*', 'README', '', false],
    // Another type than the standard one, as Excel on Windows does for CSV
    ['text/csv', 'a.csv', 'application/vnd.ms-excel', true],
    ['image/*', 'a.png', 'application/octet-stream', true],
    // An extension with more than one type
    ['application/xml', 'a.xml', 'text/xml', true],
    ['audio/wav', 'a.wav', 'audio/x-wav', true],
    // Only one of the tokens has to match
    ['font/nope,.pdf', 'a.pdf', '', true],
  ])('accept %j with %j of type %j: %s', (accept, name, type, expected) => {
    expect(matches(file(name, type), accept)).toBe(expected)
  })
})

describe('matches', () => {
  it('knows no other tokens than the standard', () => {
    for (const accept of ['*', '*/*', 'text/*', 'png', 'text/html;a=b']) {
      const page = file('a.html', 'text/html')
      expect(full.matches(page, accept), accept).toBe(false)
    }
  })

  it('takes a real File', () => {
    const real = new File(['x'], 'a.png', { type: 'image/png' })
    expect(full.matches(real, 'image/*')).toBe(true)
  })

  it('is the same in the small version, or undefined', () => {
    expect(full.matches(file('a.psd'), 'image/*')).toBe(true)
    expect(lite.matches(file('a.psd'), 'image/*')).toBeUndefined()

    const { claims, typeOf } = resolve()
    const common = ['image/*', 'audio/*', 'video/*', 'application/json']
    const types = [...claims].filter(([, list]) => list.length)
    let compared = 0
    const compare = (name: string, accept: string) => {
      const answer = lite.matches(file(name), accept)
      if (answer === undefined) return
      compared++
      expect(answer, `${name} ${accept}`).toBe(full.matches(file(name), accept))
    }
    for (const extension of typeOf.keys()) {
      for (const accept of common) compare(`a.${extension}`, accept)
    }
    for (const [type, [extension]] of types) {
      compare(`a.${extension}`, type)
      compare('a.png', type)
      compare('a.nope', type)
    }
    expect(compared).toBeGreaterThan(3000)
  })

  it('has the types that it declares', () => {
    expectTypeOf(full.matches).toEqualTypeOf<typeof declared.matches>()
    expectTypeOf(lite.matches).toEqualTypeOf<typeof declaredLite.matches>()
  })
})
