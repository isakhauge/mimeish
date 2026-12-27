import { describe, expect, expectTypeOf, it } from 'vite-plus/test'
import { lookup as published } from 'mimeish-0.0.5'
import * as api from '../src/Mimeish.ts'
import type * as declared from '../types/global.d.ts'
import { resolve } from '../scripts/rules.ts'
import { compare } from './compare.ts'

const { claims, typeOf } = resolve()

describe('compared with 0.0.5', () => {
  const { mime, extension } = compare(
    published,
    api.lookup,
    [...typeOf.keys()],
    [...claims.keys()],
  )

  it('has an answer for everything that 0.0.5 could answer', () => {
    // The number of extensions and types in the published bundle
    expect(mime.answered).toBe(1201)
    expect(extension.answered).toBe(961)
    const lost = [mime, extension].flatMap(({ changes }) =>
      Object.entries(changes).filter(([, [, now]]) => now === undefined),
    )
    expect(lost).toEqual([])
  })

  // When an answer changes on purpose, update the file with: vp test -u
  it('gives other answers only where the list says so', async () => {
    const list = { mime: mime.changes, extension: extension.changes }
    await expect(`${JSON.stringify(list, null, 2)}\n`).toMatchFileSnapshot(
      './changes-since-0.0.5.json',
    )
  })

  it('takes the same input', () => {
    for (const path of ['txt', '.png', 'a.b.json', 'C:\\x\\y.pdf']) {
      expect(api.lookup.mime(path), path).toBe(published.mime(path))
      expect(api.lookup.mime(path), path).toBeDefined()
    }
    for (const path of ['', '.', 'file.', 'README', 'a.d/README', 'x.nope']) {
      expect(api.lookup.mime(path), path).toBeUndefined()
      expect(published.mime(path), path).toBeUndefined()
    }
    // Not allowed by the types, but it did not throw
    const missing = undefined as unknown as string
    expect(published.extension(missing)).toBeUndefined()
    expect(api.lookup.extension(missing)).toBeUndefined()
    expect(api.lookup.extension('')).toBeUndefined()
  })
})

it('has the types that it declares', () => {
  expectTypeOf(api.lookup).toEqualTypeOf<typeof declared.lookup>()
})
