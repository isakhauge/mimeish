import { expect, expectTypeOf, it } from 'vite-plus/test'
import * as api from '../src/registry.ts'
import type * as declared from '../types/registry.d.ts'

it('tells the status of a type', () => {
  expect(api.mediaTypes.get('text/javascript')).toEqual({
    registered: true,
    obsolete: false,
    replacedBy: undefined,
  })
  expect(api.mediaTypes.get('application/javascript')).toEqual({
    registered: true,
    obsolete: true,
    replacedBy: 'text/javascript',
  })
  expect(api.mediaTypes.get('image/hsj2')).toMatchObject({
    obsolete: true,
    replacedBy: undefined,
  })
  expect(api.mediaTypes.get('audio/wav')).toMatchObject({ registered: false })
  expect(api.mediaTypes.get('text/nope')).toBeUndefined()
})

it('has the types that it declares', () => {
  expectTypeOf(api.mediaTypes).toEqualTypeOf<typeof declared.mediaTypes>()
})
