/**
 * Compare src/data with that of the last commit, and print what is new,
 * changed and gone as Markdown. Prints nothing when the data is the same.
 *
 * Run via: bun ./scripts/summarize-update.ts
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

/** Type to the words after it, for one packed file */
export function unpack(code: string): Map<string, string[]> {
  const rows = new Map<string, string[]>()
  for (const block of (code.split('`')[1] ?? '').split('\n\n')) {
    const [tree, ...names] = block.split('\n')
    for (const row of names) {
      const [name, ...words] = row.split(' ')
      rows.set(`${tree}/${name}`, words)
    }
  }
  return rows
}

interface Data {
  /** src/data/registry.ts */
  registry: string
  /** src/data/extensions.ts */
  extensions: string
}

export function summarize(before: Data, after: Data): string {
  if (
    before.registry === after.registry &&
    before.extensions === after.extensions
  ) {
    return ''
  }
  const read = ({ registry, extensions }: Data) => {
    const types = new Map<string, string>()
    const best = new Map<string, string>()
    for (const [type, words] of unpack(extensions)) {
      best.set(type, words[0].replace('*', ''))
      for (const word of words) if (word[0] !== '*') types.set(word, type)
    }
    const status = new Map(
      [...unpack(registry)].map(([type, [word = '']]) => [type, word]),
    )
    return { types, best, status }
  }
  const old = read(before)
  const now = read(after)

  const added = (a: Map<string, string>, b: Map<string, string>) =>
    [...b].filter(([key]) => !a.has(key))
  const changed = (a: Map<string, string>, b: Map<string, string>) =>
    [...b].flatMap(([key, value]) => {
      const previous = a.get(key)
      return previous === undefined || previous === value
        ? []
        : [[key, previous, value]]
    })
  const code = (text: string) => `\`${text}\``
  const describe = (word: string) => {
    if (word === '') return 'registered'
    if (word === '?') return 'not at IANA'
    return word === '!' ? 'obsolete' : `obsolete, use ${word.slice(1)}`
  }

  const sections: [string, string[]][] = [
    [
      'Gone: extensions without an answer',
      added(now.types, old.types).map(
        ([name, type]) => `${code(name)}, was ${code(type)}`,
      ),
    ],
    ['Gone: types', added(now.status, old.status).map(([type]) => code(type))],
    [
      'Changed: the type of an extension',
      changed(old.types, now.types).map(
        ([name, was, is]) => `${code(name)}: ${code(was)} → ${code(is)}`,
      ),
    ],
    [
      'Changed: the best extension of a type',
      changed(old.best, now.best).map(
        ([type, was, is]) => `${code(type)}: ${code(was)} → ${code(is)}`,
      ),
    ],
    [
      'Changed: the status of a type',
      changed(old.status, now.status).map(
        ([type, was, is]) =>
          `${code(type)}: ${describe(was)} → ${describe(is)}`,
      ),
    ],
    [
      'New extensions',
      added(old.types, now.types).map(
        ([name, type]) => `${code(name)}: ${code(type)}`,
      ),
    ],
    [
      'New types',
      added(old.status, now.status).map(
        ([type, word]) => `${code(type)}${word ? `, ${describe(word)}` : ''}`,
      ),
    ],
  ]
  // GitHub takes 65,536 characters
  const LIMIT = 75
  const text = sections
    .filter(([, lines]) => lines.length)
    .map(([title, lines]) => {
      const shown = lines.slice(0, LIMIT).map((line) => `- ${line}`)
      const rest = lines.length - shown.length
      if (rest) shown.push(`- and ${rest} more`)
      return `### ${title} (${lines.length})\n\n${shown.join('\n')}`
    })
  // Such as another order of the extensions after the first one
  if (!text.length) text.push('Only the order of the data changed.')
  return `${text.join('\n\n')}\n`
}

if (import.meta.main) {
  const pair = (read: (path: string) => string): Data => ({
    registry: read('src/data/registry.ts'),
    extensions: read('src/data/extensions.ts'),
  })
  const git = (path: string) =>
    execFileSync('git', ['show', `HEAD:${path}`], { encoding: 'utf8' })
  process.stdout.write(
    summarize(
      pair(git),
      pair((path) => readFileSync(path, 'utf8')),
    ),
  )
}
