# The MIME data

`bun run data:update` gets the newest sources and builds `src/data` from them. `bun run data:build` does only the second part and needs no network. Look at the diff of `tests/changes-since-0.0.5.json` after an update (`bun run test -u` writes it), then run the tests.

## Sources

| Source                                                            | What it gives                        | Where                                                                  |
| ----------------------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------- |
| [IANA media types](https://www.iana.org/assignments/media-types/) | Types, and which ones are obsolete   | `iana/media-types.xml`, the file as IANA serves it                     |
| The registration page of each type at IANA                        | File extensions                      | `iana/file-extensions.json`, the text of the "File extension(s)" field |
| [mime-db](https://github.com/jshttp/mime-db)                      | Types and extensions that IANA lacks | The `mime-db` package, pinned in `package.json`                        |

`sources.json` holds the date, version and checksum of each. The [WHATWG MIME Sniffing standard](https://mimesniff.spec.whatwg.org/) has no list to import. The tests check the types it names for JavaScript, JSON, HTML and XML.

## The rule when sources disagree

**The list** holds every type in the IANA registry and every type in mime-db, and nothing else.

**An extension can have many types.** `lookup.mime()` gives one:

1. If mime-db gives the extension to a type that is not obsolete, only the types in mime-db count, together with the registered name of the same format: `audio/flac` for `audio/x-flac`. A form at IANA is free text by the applicant, and one of them claims `.wav` for `audio/L16`. Such a claim alone does not take an extension away. In all other cases, all types that claim it at IANA count.
2. Of these, the first difference in this list decides:
   1. any type before `application/octet-stream`
   2. a current type before an obsolete one
   3. a type registered at IANA before one that is not
   4. a name without `x-` before one with it
   5. the answer of version 0.0.5, or its new name
   6. the type that is named like the extension
   7. a standard type before a vendor (`vnd.`) or personal (`prs.`) one
   8. a type without a `+suffix`
   9. the shorter name, then the alphabet

**A type can have many extensions.** `lookup.extension()` gives the answer of version 0.0.5 if there was one, else the extension that is named like the type, else the first one in mime-db, else the first one at IANA.

**Exceptions** stand in `scripts/rules.ts`, each with its reason. They are for cases where the rule picks the type of another format.

An extension with a dot in it, such as `.ccr.gz`, is left out. `lookup.mime()` sees only the part after the last dot.
