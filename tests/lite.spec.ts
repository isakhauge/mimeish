import { describe, expect, expectTypeOf, it } from 'vite-plus/test'
import { resolve } from '../scripts/rules.ts'
import { readBrowsers } from '../scripts/sources.ts'
import { lookup as lite } from '../src/lite.ts'
import { lookup } from '../src/Mimeish.ts'
import type * as declared from '../types/lite.d.ts'

const { claims, typeOf } = resolve()

describe('mimeish/lite', () => {
  it('gives the answer of the full version or none', () => {
    let answers = 0
    for (const extension of typeOf.keys()) {
      const answer = lite.mime(`file.${extension}`)
      if (answer === undefined) continue
      expect(answer).toBe(lookup.mime(`file.${extension}`))
      answers++
    }
    expect(answers).toBeGreaterThan(400)
    for (const type of claims.keys()) {
      const list = lite.extensions(type)
      expect(lite.extension(type)).toBe(list[0])
      if (list.length) expect(list).toEqual(lookup.extensions(type))
    }
  })

  it('has every type in the tables of the browsers', () => {
    const types = Object.values(readBrowsers()).flatMap(Object.keys)
    for (const type of types) {
      expect(lite.extensions(type)).toEqual(lookup.extensions(type))
    }
  })

  it.each([
    'html',
    'css',
    'js',
    'mjs',
    'json',
    'xml',
    'txt',
    'csv',
    'md',
    'pdf',
    'png',
    'jpg',
    'gif',
    'svg',
    'webp',
    'avif',
    'ico',
    'mp3',
    'mp4',
    'webm',
    'wav',
    'ogg',
    'mov',
    'woff2',
    'ttf',
    'zip',
    'gz',
    'wasm',
    'webmanifest',
    'docx',
    'xlsx',
    'pptx',
    'odt',
    'yaml',
    'ics',
    'glb',
  ])('knows .%s', (extension) => {
    expect(lite.mime(`file.${extension}`)).toBeDefined()
  })

  it.each(['rar', 'psd', 'typ'])('does not know .%s', (extension) => {
    expect(lookup.mime(`file.${extension}`)).toBeDefined()
    expect(lite.mime(`file.${extension}`)).toBeUndefined()
  })

  it('has the types that it declares', () => {
    expectTypeOf(lite).toEqualTypeOf<typeof declared.lookup>()
  })
})
