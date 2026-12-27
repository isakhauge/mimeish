import type { Lookup } from '../types/global.d.ts'
import type { NamedFile } from '../types/matches.d.ts'

/**
 * Make the check that `<input accept>` stands for in the HTML standard. The
 * answer is undefined when the data cannot tell. That happens only in the
 * small version, which does not know all types.
 */
export function createMatches({ mime, extensions }: Lookup) {
  return (file: NamedFile, accept: string): boolean | undefined => {
    const name = file.name.toLowerCase()
    const extension = name.includes('.') ? name.split('.').pop()! : ''
    const type = file.type.toLowerCase().split(';')[0].trim()

    const check = (token: string): boolean | undefined => {
      if (token[0] === '.') return name.endsWith(token)
      // The standard has a * for these three only
      const group = /^(?:audio|image|video)\/(?=\*$)/.exec(token)?.[0]
      if (group ? type.startsWith(group) : type === token) return true
      // The standard allows no parameters here, but extensions() does
      if (token.includes(';')) return false
      // The browser left the type empty or has another one: use the name
      if (!extension) return false
      if (group) return mime(name)?.startsWith(group)
      const known = extensions(token)
      return known.length ? known.includes(extension) : undefined
    }

    const answers = accept
      .toLowerCase()
      .split(',')
      .map((token) => token.trim())
      .filter(Boolean)
      .map(check)
    if (!answers.length || answers.includes(true)) return true
    return answers.includes(undefined) ? undefined : false
  }
}
