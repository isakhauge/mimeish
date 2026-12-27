import { expect, it } from 'vite-plus/test'
import { summarize } from '../scripts/summarize-update.ts'

const data = (registry: string, extensions: string) => ({
  registry: `export default \`${registry}\`\n`,
  extensions: `export default \`${extensions}\`\n`,
})

const before = data(
  'image\na\nb\ngone ?\n\ntext\nx',
  'image\na a aa\nb bb\n\ntext\nx old lost',
)

it('says nothing when the data is the same', () => {
  expect(summarize(before, { ...before })).toBe('')
})

it('lists what is new, changed and gone', () => {
  const after = data(
    'image\na !image/b\nb\n\ntext\nnew\nx',
    'image\na aa\nb bb a\n\ntext\nnew fresh *old\nx old',
  )
  expect(summarize(before, after))
    .toBe(`### Gone: extensions without an answer (1)

- \`lost\`, was \`text/x\`

### Gone: types (1)

- \`image/gone\`

### Changed: the type of an extension (1)

- \`a\`: \`image/a\` → \`image/b\`

### Changed: the best extension of a type (1)

- \`image/a\`: \`a\` → \`aa\`

### Changed: the status of a type (1)

- \`image/a\`: registered → obsolete, use image/b

### New extensions (1)

- \`fresh\`: \`text/new\`

### New types (1)

- \`text/new\`
`)
})

it('cuts a long list', () => {
  const names = Array.from({ length: 80 }, (_, index) => `n${index}`)
  const after = data(
    `${before.registry.split('`')[1]}\n${names.join('\n')}`,
    '',
  )
  expect(summarize(before, after)).toContain('- and 5 more')
})

it('says so when only the order changed', () => {
  const old = data('image\na', 'image\na a b c')
  const now = data('image\na', 'image\na a c b')
  expect(summarize(old, now)).toBe('Only the order of the data changed.\n')
})
