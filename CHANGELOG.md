# Changelog

All notable changes to Mimeish are documented here.

## [Unreleased]

Proposed version: 0.1.0.

The MIME data is new, and comes straight from IANA and mime-db. `lookup.mime()` and `lookup.extension()` work as before.

### Changed

- **1792 file extensions instead of 1201.** New ones include `typ`, `ipynb`, `parquet`, `jxl`, `zst`, `h5`, `lottie`, `gpkg` and `mermaid`.
- **38 extensions have another MIME type**, because the old one was not the registered name. If you compare types in your code, check these:

  | Extension                  | 0.0.5                                         | Now                                       |
  | -------------------------- | --------------------------------------------- | ----------------------------------------- |
  | `aac`                      | `audio/x-aac`                                 | `audio/aac`                               |
  | `afp` `listafp` `list3820` | `application/vnd.ibm.modcap`                  | `application/vnd.afpc.modca`              |
  | `asf`                      | `video/x-ms-asf`                              | `application/vnd.ms-asf`                  |
  | `bdoc`                     | `application/x-bdoc`                          | `application/bdoc`                        |
  | `bmp`                      | `image/x-ms-bmp`                              | `image/bmp`                               |
  | `cbz`                      | `application/x-cbr`                           | `application/vnd.comicbook+zip`           |
  | `coffee`                   | `text/coffeescript`                           | `application/vnd.coffeescript`            |
  | `fdf`                      | `application/vnd.fdf`                         | `application/fdf`                         |
  | `flac`                     | `audio/x-flac`                                | `audio/flac`                              |
  | `gbr`                      | `application/rpki-ghostbusters`               | `application/vnd.gerber`                  |
  | `ico`                      | `image/x-icon`                                | `image/vnd.microsoft.icon`                |
  | `jpm` `jpgm`               | `video/jpm`                                   | `image/jpm`                               |
  | `key`                      | `application/x-iwork-keynote-sffkey`          | `application/vnd.apple.keynote`           |
  | `m4a`                      | `audio/x-m4a`                                 | `audio/mp4`                               |
  | `mka`                      | `audio/x-matroska`                            | `audio/matroska`                          |
  | `mkv`                      | `video/x-matroska`                            | `video/matroska`                          |
  | `mlp`                      | `application/vnd.dolby.mlp`                   | `audio/vnd.dolby.mlp`                     |
  | `mml`                      | `text/mathml`                                 | `application/mathml+xml`                  |
  | `numbers`                  | `application/x-iwork-numbers-sffnumbers`      | `application/vnd.apple.numbers`           |
  | `odb`                      | `application/vnd.oasis.opendocument.database` | `application/vnd.oasis.opendocument.base` |
  | `org`                      | `text/x-org`                                  | `text/org`                                |
  | `p12` `pfx`                | `application/x-pkcs12`                        | `application/pkcs12`                      |
  | `pages`                    | `application/x-iwork-pages-sffpages`          | `application/vnd.apple.pages`             |
  | `pcx`                      | `image/x-pcx`                                 | `image/vnd.zbrush.pcx`                    |
  | `pdb`                      | `application/x-pilot`                         | `application/vnd.palm`                    |
  | `pgn`                      | `application/x-chess-pgn`                     | `application/vnd.chess-pgn`               |
  | `rar`                      | `application/x-rar-compressed`                | `application/vnd.rar`                     |
  | `sql`                      | `application/x-sql`                           | `application/sql`                         |
  | `texi` `texinfo`           | `application/x-texinfo`                       | `application/texinfo`                     |
  | `vcf`                      | `text/x-vcard`                                | `text/vcard`                              |
  | `wav`                      | `audio/x-wav`                                 | `audio/wav`                               |
  | `yaml` `yml`               | `text/yaml`                                   | `application/yaml`                        |

  The old types still work in `lookup.extension()`.

- **No dependencies.** 0.0.5 installed `mime.json`, although it was already in the bundle.
- The npm package no longer has the source, the tests and the coverage report in it.

### Added

- `mimeish/registry` has every known MIME type, 2758 in all, and tells which ones are registered at IANA, which are obsolete, and what replaces them.
- `lookup.extension()` knows 1764 types instead of 961.

### Fixed

- `lookup.extension('text/plain')` gives `txt`, as the README says. It gave `conf`.
- Capitals work: `lookup.mime('IMG_0001.JPG')` gave `undefined`.
- Parameters work: `lookup.extension('text/csv; charset=utf-8')` gave `undefined`.
- `lookup.mime('file.constructor')` gives `undefined`. It gave a function.
- The README showed a call to `lookup()`, which is not a function.

## [0.0.5] — 2023-09-05

The last version before this changelog.
