# The logo and the cards

`draw.py` draws every picture in [assets](../../assets): the logo and the six cards of the README, each for light and dark.

It needs [uv](https://docs.astral.sh/uv/) and Bun. From the root of the repository:

```sh
uv run scripts/images/draw.py
git diff --stat assets
```

If you changed nothing in the script, the second command prints nothing. The versions of all tools are fixed in the script, since another version can write the same picture in another way.

The text of the cards is in `CARDS`, and the big figures are in `big_fact`. The title of each card is also its alt text, so copy a new one to the README. The script stops when a text is too wide for its card.

None of this is in the npm package.

## Fonts

The pictures hold outlines, not fonts. The script takes them from two fonts under the [SIL Open Font License 1.1](https://openfontlicense.org), which allows sharing them together with their license:

| Font                                                         | Used for                        | License                                   |
| ------------------------------------------------------------ | ------------------------------- | ----------------------------------------- |
| [Inter](https://github.com/rsms/inter)                       | The cards                       | [LICENSE](./fonts/inter/LICENSE)          |
| [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | The name, and code on the cards | [LICENSE](./fonts/jetbrains-mono/LICENSE) |

The files are the Latin parts from [Fontsource](https://fontsource.org) 5.1.0, unchanged.
