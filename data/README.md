# The MIME data

`bun run data:update` gets the newest sources and builds `src/data` from them. `bun run data:build` does only the second part and needs no network. Then run `bun run test:changes`, look at the diff of `tests/changes-since-0.0.5.json`, and run the tests. A [workflow](../.github/workflows/update-data.yml) does this once a month.

## Sources

| Source                                                                                                                                                                                                   | What it gives                        | Where                                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------- |
| [IANA media types](https://www.iana.org/assignments/media-types/)                                                                                                                                        | Types, and which ones are obsolete   | `iana/media-types.xml`, the file as IANA serves it                     |
| The registration page of each type at IANA                                                                                                                                                               | File extensions                      | `iana/file-extensions.json`, the text of the "File extension(s)" field |
| [mime-db](https://github.com/jshttp/mime-db)                                                                                                                                                             | Types and extensions that IANA lacks | The `mime-db` package, pinned in `package.json`                        |
| [Firefox](https://github.com/mozilla-firefox/firefox/blob/main/uriloader/exthandler/nsExternalHelperAppService.cpp) and [Chromium](https://github.com/chromium/chromium/blob/main/net/base/mime_util.cc) | The best extension of a type         | `browsers.json`                                                        |

The tables of the browsers are in `browsers.json`. `data:update` does not touch them, since a new one can change answers. To renew them, put newer commits in `scripts/update-browsers.ts` and run `bun run data:browsers`.

`sources.json` holds the date or version of each. The [WHATWG MIME Sniffing standard](https://mimesniff.spec.whatwg.org/) has no list to import. The tests check the types it names for JavaScript, JSON, HTML and XML.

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

**A type can have many extensions.** The best one is what `lookup.extension()` answers. The first of these that gives one decides:

1. The table in Firefox, then the one in Chromium, of the extension that a download of the type gets: `jpg`, `html`, `mp3`, `xls`. Not for `application/octet-stream`, which can be anything.
2. The first choice of two out of three: mime-db, the page at IANA, and version 0.0.5.
3. The extension that is named like the type.
4. The first one for which `lookup.mime()` gives the type back.
5. The first one in mime-db, then at IANA.

Where the new answer and that of 0.0.5 are both in use, the new one stays for these reasons:

| Type                           | 0.0.5    | Now    | Why                                                         |
| ------------------------------ | -------- | ------ | ----------------------------------------------------------- |
| `image/tiff`                   | `tif`    | `tiff` | Firefox and Chromium both give a download this one          |
| `application/mathml+xml`       | `mathml` | `mml`  | The only one that IANA has, and the first in Firefox        |
| `application/x-lzh-compressed` | `lha`    | `lzh`  | The type has its name, and mime-db has it first             |
| `application/x-font-type1`     | `afm`    | `pfa`  | An `.afm` has only the measures of a font, and not the font |
| `video/vnd.mpegurl`            | `m4u`    | `mxu`  | Both are rare. IANA and mime-db have this one first         |
| `application/vnd.acucorp`      | `acutc`  | `atc`  | Both are rare. IANA and mime-db have this one first         |

**Exceptions** stand in `scripts/rules.ts`, each with its reason. They are for cases where the rule picks the type of another format, or an extension that few people use.

An extension with a dot in it, such as `.ccr.gz`, is left out. `lookup.mime()` sees only the part after the last dot.

## The small version

`mimeish/lite` has the types that Firefox or Chromium lists in its table, and each current type in the standards tree at IANA (without `vnd.`, `prs.` or `x-`) that owns an extension which mime-db knows too. A type comes with all its extensions. If an extension belongs to a type that is not in the small version, `lookup.mime()` gives `undefined` for it.
