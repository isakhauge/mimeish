type Lookup = {
  mime: (path: string) => string | undefined
  extension: (mimeType: string) => string | undefined
}

type Changes = Record<string, [before: string, after: string | undefined]>

/**
 * Ask two versions of the library the same questions. Lists each question
 * that the old one could answer and the new one answers differently. Plain
 * code without imports, so that it also runs inside a browser page.
 */
export function compare(
  before: Lookup,
  after: Lookup,
  extensions: string[],
  types: string[],
) {
  const changed = (
    questions: string[],
    ask: (lookup: Lookup, question: string) => string | undefined,
  ) => {
    const changes: Changes = {}
    let answered = 0
    for (const question of questions) {
      const old = ask(before, question)
      if (old === undefined) continue
      answered++
      const now = ask(after, question)
      if (now !== old) changes[question] = [old, now]
    }
    return { answered, changes }
  }
  return {
    mime: changed(extensions, (lookup, extension) =>
      lookup.mime(`some.folder/file.${extension}`),
    ),
    extension: changed(types, (lookup, type) => lookup.extension(type)),
  }
}
