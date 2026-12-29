<h1 align="center">
  <picture>
    <source srcset="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/mimeish-logo-dark.svg" media="(prefers-color-scheme: dark)">
    <img src="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/mimeish-logo-light.svg" width="240" alt="Mimeish">
  </picture>
</h1>

<p align="center">Get the MIME type of a file name, or the file extension of a MIME type. Made for the browser.</p>

<p align="center">
  <a href="https://www.npmjs.com/package/mimeish"><img src="https://img.shields.io/npm/v/mimeish?label=npm&style=plastic" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/mimeish"><img src="https://img.shields.io/npm/dw/mimeish?label=downloads&style=plastic" alt="npm downloads per week"></a>
  <a href="https://bundlejs.com/?q=mimeish"><img src="https://img.shields.io/bundlejs/size/mimeish?label=gzipped&style=plastic" alt="bundle size, minified and gzipped"></a>
  <a href="https://github.com/isakhauge/mimeish/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/isakhauge/mimeish/ci.yml?branch=main&label=CI&style=plastic" alt="CI status"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/isakhauge/mimeish?color=green&style=plastic" alt="MIT license"></a>
</p>

<p align="center">
  <picture>
    <source srcset="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-lookup-dark.svg" media="(prefers-color-scheme: dark)">
    <img src="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-lookup-light.svg" width="360" alt="Lookup: .jpg and image/jpeg. Both ways. From a file name to its MIME type. And back again.">
  </picture>
  <picture>
    <source srcset="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-coverage-dark.svg" media="(prefers-color-scheme: dark)">
    <img src="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-coverage-light.svg" width="360" alt="Coverage: 1700+. Knows them all-ish. More than 1700 file extensions. Every type that IANA has registered.">
  </picture>
  <picture>
    <source srcset="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-size-dark.svg" media="(prefers-color-scheme: dark)">
    <img src="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-size-light.svg" width="360" alt="Size: &lt;16 kB. Small, or smaller. Under 16 kB gzipped, no dependencies. Or about 300 types in under 4 kB.">
  </picture>
  <picture>
    <source srcset="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-dropped-files-dark.svg" media="(prefers-color-scheme: dark)">
    <img src="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-dropped-files-light.svg" width="360" alt="Dropped files: image/*, .pdf. Same rule for drops. Your accept list, for dropped files too. It looks at the name and type only.">
  </picture>
  <picture>
    <source srcset="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-registry-dark.svg" media="(prefers-color-scheme: dark)">
    <img src="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-registry-light.svg" width="360" alt="Registry: obsolete: true. Old types, marked. Every IANA type with its status. Import it only when you need it.">
  </picture>
  <picture>
    <source srcset="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-data-dark.svg" media="(prefers-color-scheme: dark)">
    <img src="https://raw.githubusercontent.com/isakhauge/mimeish/main/assets/card-data-light.svg" width="360" alt="Data: IANA. Checked monthly. Straight from IANA and mime-db. A new look every month.">
  </picture>
</p>

## Install

```bash
npm install mimeish
```

Or use it in a page without a build step:

```html
<script type="module">
  import { lookup } from 'https://unpkg.com/mimeish'
</script>
```

## Usage

### File name to MIME type

```js
import { lookup } from 'mimeish'

lookup.mime('file.txt') // 'text/plain'
lookup.mime('photos/IMG_0001.JPG') // 'image/jpeg'
lookup.mime('json') // 'application/json'
lookup.mime('README') // undefined
```

### MIME type to file extension

```js
lookup.extension('image/jpeg') // 'jpg'
lookup.extension('application/json; charset=utf-8') // 'json'
lookup.extension('text/nope') // undefined

lookup.extensions('image/jpeg') // ['jpg', 'jpeg', 'jpe'], the best one first
lookup.extensions('text/nope') // []
```

Extensions come without a dot.

### Check dropped files

A browser applies `<input accept="…">` to files that a user picks, but not to files that they drop or paste. `matches` does the same check for those.

```js
import { matches } from 'mimeish'

const accept = 'image/*, .pdf'

dropZone.addEventListener('drop', (event) => {
  event.preventDefault()
  const files = [...event.dataTransfer.files]
  const accepted = files.filter((file) => matches(file, accept))
})
```

`accept` follows the [HTML standard](https://html.spec.whatwg.org/multipage/input.html#attr-input-accept): extensions (`.pdf`), `image/*`, `audio/*` and `video/*`, and exact types (`text/csv`), with commas between them. Capitals and spaces do not matter. An empty `accept` takes every file. Other forms, such as `*/*`, `text/*` or `pdf` without a dot, match nothing.

A type in `accept` matches when `file.type` **or** the extension in the file name fits it. Browsers leave `file.type` empty for files they do not know, and some give another type, such as `application/vnd.ms-excel` for a CSV file on Windows.

> **This is not a safety check.** `matches` looks at the name and the type only, and anyone can change both. It does not read the file. Check uploads on your server.

### The small version

`mimeish/lite` knows common web types only: about 300 types in 3.1 kB gzipped instead of 15.5 kB.

```js
import { lookup } from 'mimeish/lite'

lookup.mime('photo.png') // 'image/png'
lookup.mime('backup.rar') // undefined, the full version knows it
```

It has the same functions, and gives the same answer as the full version or none. For `matches`, none is `undefined`: only the full version can tell. In it are:

- the types that Firefox or Chromium lists in its own table, such as images, Office files and PDF
- the standard types at IANA that own an extension in wide use, such as fonts, `webmanifest` and `yaml`

Vendor types that no browser lists, such as `rar` and `psd`, are not in it.

### Every MIME type and its status

Many types have no file extension. The full list is a separate file, so it costs nothing until you import it (15 kB gzipped).

```js
import { mediaTypes } from 'mimeish/registry'

mediaTypes.has('application/dns-message') // true
mediaTypes.get('application/javascript')
// { registered: true, obsolete: true, replacedBy: 'text/javascript' }
```

| Field        | Meaning                                                           |
| ------------ | ----------------------------------------------------------------- |
| `registered` | IANA has the type in its registry. If not, only mime-db lists it. |
| `obsolete`   | IANA marks the type as obsolete or deprecated.                    |
| `replacedBy` | The type to use in place of an obsolete one, when IANA names one. |

`mediaTypes` is a `Map`. Its keys are in lower case.

## Good to know

- Mimeish looks only at the name. It does not read the file, so do not use it to decide if an upload is safe.
- It is 15.5 kB gzipped, has no dependencies, and unpacks nothing before the first lookup.
- It works in Chrome and Edge 87, Firefox 78, Safari 14 and later, and in Node. It is an ES module.

## The data

Mimeish knows almost 1800 file extensions, and every type that [IANA](https://www.iana.org/assignments/media-types/) has registered.

The data comes straight from the IANA registry and from [mime-db](https://github.com/jshttp/mime-db), and is checked for news every month. [sources.json](./data/sources.json) has the date. [data/README.md](./data/README.md) tells how it is built and what happens when the two disagree. See [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md) for the licenses.

## Contributing

You need [Bun](https://bun.sh).

| Command                | What it does                                             |
| ---------------------- | -------------------------------------------------------- |
| `bun install`          | Get the tools                                            |
| `bun run test`         | Run the tests                                            |
| `bun run check`        | Check format and lint                                    |
| `bun run build`        | Build `dist` and check its size                          |
| `bun run test:package` | Use the built package beside 0.0.5, in Node and browsers |
| `bun run data:update`  | Get the newest MIME data                                 |
| `bun run test:changes` | Update the list of answers that differ from 0.0.5        |

`test:package` needs a browser: `bunx playwright install chromium`.

Once a month a workflow runs `data:update`, and opens a pull request when the data changed. To start it by hand: Actions, "Update the MIME data", Run workflow.

A tag such as `v1.2.3` publishes to npm. The version in `package.json` must be the same.

## License

[MIT](./LICENSE) © Isak Hauge
