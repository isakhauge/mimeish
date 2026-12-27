# Changelog

All notable changes to Mimeish are documented here.

## [0.1.0] — 2026-12-27

The MIME data is new, and comes straight from IANA and mime-db. Everything that 0.0.5 could answer still has an answer, but some answers are better ones. The two tables below have them all.

### Changed

- **1792 file extensions instead of 1201.** New ones include `typ`, `ipynb`, `parquet`, `jxl`, `zst`, `h5`, `lottie`, `gpkg` and `mermaid`.
- **39 extensions have another MIME type**, mostly because the old one was not the registered name. If you compare types in your code, check these:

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
  | `mts`                      | `model/vnd.mts`                               | `video/mp2t`                              |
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

- **`lookup.extension()` gives the extension that people expect** for 61 MIME types: `jpg`, `html` and `mp3` instead of `jpe`, `htm` and `m2a`. 0.0.5 gave the first one in the alphabet. Now it follows Firefox and Chromium, and [a written rule](https://github.com/isakhauge/mimeish/blob/main/data/README.md) for the rest.

  | MIME type                           | 0.0.5      | Now       |
  | ----------------------------------- | ---------- | --------- |
  | `application/java-archive`          | `ear`      | `jar`     |
  | `application/mathml+xml`            | `mathml`   | `mml`     |
  | `application/mp4`                   | `m4p`      | `mp4`     |
  | `application/onenote`               | `onepkg`   | `onetoc`  |
  | `application/pkcs7-mime`            | `p7c`      | `p7m`     |
  | `application/postscript`            | `ai`       | `ps`      |
  | `application/rdf+xml`               | `owl`      | `rdf`     |
  | `application/sieve`                 | `sieve`    | `siv`     |
  | `application/vnd.acucorp`           | `acutc`    | `atc`     |
  | `application/vnd.clonk.c4group`     | `c4d`      | `c4g`     |
  | `application/vnd.dece.data`         | `uvd`      | `uvf`     |
  | `application/vnd.dece.unspecified`  | `uvvx`     | `uvx`     |
  | `application/vnd.dece.zip`          | `uvvz`     | `uvz`     |
  | `application/vnd.fdsn.seed`         | `dataless` | `seed`    |
  | `application/vnd.framemaker`        | `book`     | `fm`      |
  | `application/vnd.kahootz`           | `ktr`      | `ktz`     |
  | `application/vnd.koan`              | `skd`      | `skp`     |
  | `application/vnd.ms-excel`          | `xla`      | `xls`     |
  | `application/vnd.ms-powerpoint`     | `pot`      | `ppt`     |
  | `application/vnd.ms-works`          | `wcm`      | `wps`     |
  | `application/vnd.palm`              | `oprc`     | `pdb`     |
  | `application/vnd.quark.quarkxpress` | `qwd`      | `qxd`     |
  | `application/vnd.solent.sdkm+xml`   | `sdkd`     | `sdkm`    |
  | `application/vnd.tcpdump.pcap`      | `cap`      | `pcap`    |
  | `application/vnd.uoml+xml`          | `uo`       | `uoml`    |
  | `application/x-bzip2`               | `boz`      | `bz2`     |
  | `application/x-cbr`                 | `cb7`      | `cbr`     |
  | `application/x-director`            | `cct`      | `dir`     |
  | `application/x-font-type1`          | `afm`      | `pfa`     |
  | `application/x-lzh-compressed`      | `lha`      | `lzh`     |
  | `application/x-msdownload`          | `bat`      | `exe`     |
  | `application/x-msmediaview`         | `m13`      | `mvb`     |
  | `application/x-msmetafile`          | `emz`      | `wmz`     |
  | `application/x-netcdf`              | `cdf`      | `nc`      |
  | `application/x-pilot`               | `pdb`      | `prc`     |
  | `application/x-texinfo`             | `texi`     | `texinfo` |
  | `application/xhtml+xml`             | `xht`      | `xhtml`   |
  | `application/xml`                   | `rng`      | `xml`     |
  | `audio/aac`                         | `adts`     | `aac`     |
  | `audio/midi`                        | `kar`      | `midi`    |
  | `audio/mp4`                         | `mp4a`     | `m4a`     |
  | `audio/mpeg`                        | `m2a`      | `mp3`     |
  | `image/bmp`                         | `dib`      | `bmp`     |
  | `image/jpeg`                        | `jpe`      | `jpg`     |
  | `image/jpx`                         | `jpf`      | `jpx`     |
  | `image/prs.btif`                    | `btf`      | `btif`    |
  | `image/tiff`                        | `tif`      | `tiff`    |
  | `image/vnd.dece.graphic`            | `uvg`      | `uvi`     |
  | `image/vnd.djvu`                    | `djv`      | `djvu`    |
  | `image/x-pict`                      | `pct`      | `pic`     |
  | `text/html`                         | `htm`      | `html`    |
  | `text/markdown`                     | `markdown` | `md`      |
  | `text/plain`                        | `conf`     | `txt`     |
  | `text/sgml`                         | `sgm`      | `sgml`    |
  | `text/stylus`                       | `styl`     | `stylus`  |
  | `text/troff`                        | `man`      | `t`       |
  | `text/vcard`                        | `vcard`    | `vcf`     |
  | `video/3gpp`                        | `3gp`      | `3gpp`    |
  | `video/jpm`                         | `jpgm`     | `jpm`     |
  | `video/mpeg`                        | `m1v`      | `mpeg`    |
  | `video/vnd.mpegurl`                 | `m4u`      | `mxu`     |

- **No dependencies.** 0.0.5 installed `mime.json`, although it was already in the bundle.
- The npm package no longer has the source, the tests and the coverage report in it.

### Added

- `lookup.extensions('image/jpeg')` gives all extensions of a type, the best one first: `['jpg', 'jpeg', 'jpe']`.
- `matches(file, 'image/*, .pdf')` tells if a dropped or pasted file fits the `accept` attribute of a file input, by the rule of the HTML standard. It looks at the name and the type only, and is no safety check.
- `mimeish/lite` has the same functions for common web types, in 3.1 kB gzipped. It gives the same answer as the full version or none.
- `mimeish/registry` has every known MIME type, 2758 in all, and tells which ones are registered at IANA, which are obsolete, and what replaces them.
- `lookup.extension()` knows 1764 types instead of 961.

### Fixed

- Capitals work: `lookup.mime('IMG_0001.JPG')` gave `undefined`.
- Parameters work: `lookup.extension('text/csv; charset=utf-8')` gave `undefined`.
- `lookup.mime('file.constructor')` gives `undefined`. It gave a function.
- The README showed a call to `lookup()`, which is not a function.

## [0.0.5] — 2023-09-05

The last version before this changelog.
