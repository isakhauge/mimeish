# /// script
# requires-python = ">=3.13"
# dependencies = [
#   "brotli==1.2.1",
#   "fonttools==4.69.1",
#   "skia-pathops==0.9.2",
#   "uharfbuzz==0.57.0",
# ]
# ///
"""Draw the logo and the cards of the README into assets/. See README.md here."""

import html
import io
import subprocess
from functools import cache
from pathlib import Path

import pathops
import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent.parent / 'assets'
SVGO = 'svgo@4.0.0'

THEMES = {
    'light': dict(card='#ffffff', border='#e5e5e5', ink='#0a0a0a', muted='#636363', line='#e5e5e5'),
    'dark': dict(card='#0a0a0a', border='#262626', ink='#fafafa', muted='#a3a3a3', line='#303030'),
}

# File name, label, headline, two lines, and the big fact as words for the title
CARDS = [
    ('lookup', 'Lookup', 'Both ways.',
     ['From a file name to its MIME type.', 'And back again.'], '.jpg and image/jpeg'),
    ('coverage', 'Coverage', 'Knows them all-ish.',
     ['More than 1700 file extensions.', 'Every type that IANA has registered.'], '1700+'),
    ('size', 'Size', 'Small, or smaller.',
     ['About 16 kB gzipped, no dependencies.', 'Or about 300 types in under 4 kB.'], '~16 kB'),
    ('dropped-files', 'Dropped files', 'Same rule for drops.',
     ['Your accept list, for dropped files too.', 'It looks at the name and type only.'], 'image/*, .pdf'),
    ('registry', 'Registry', 'Old types, marked.',
     ['Every IANA type with its status.', 'Import it only when you need it.'], 'obsolete: true'),
    ('data', 'Data', 'Checked monthly.',
     ['Straight from IANA and mime-db.', 'A new look every month.'], 'IANA'),
]


# --- Text as outlines

def number(value):
    return f'{value:.2f}'.rstrip('0').rstrip('.')


@cache
def load_font(family, weight):
    font = TTFont(HERE / 'fonts' / family / f'{family}-latin-{weight}-normal.woff2')
    font.flavor = None
    data = io.BytesIO()
    font.save(data)
    shaper = hb.Font(hb.Face(data.getvalue()))
    return font.getGlyphSet(), shaper, font['head'].unitsPerEm, font.getGlyphOrder()


def draw_text(pen, string, family, weight, size, x, y, tracking):
    """Draw with the pen, if there is one, and return the width."""
    glyphs, shaper, units, order = load_font(family, weight)
    buffer = hb.Buffer()
    buffer.add_str(string)
    buffer.guess_segment_properties()
    hb.shape(shaper, buffer, {'kern': True, 'liga': False, 'calt': False})
    scale = size / units
    assert all(info.codepoint for info in buffer.glyph_infos), f'{family} lacks a glyph of {string}'
    width = sum(p.x_advance * scale + tracking for p in buffer.glyph_positions) - tracking
    if pen:
        for info, p in zip(buffer.glyph_infos, buffer.glyph_positions):
            matrix = (scale, 0, 0, -scale, x + p.x_offset * scale, y)
            glyphs[order[info.codepoint]].draw(TransformPen(pen, matrix))
            x += p.x_advance * scale + tracking
    return width


def text(string, family, weight, size, x, y, fill, tracking=0):
    pen = SVGPathPen(load_font(family, weight)[0], ntos=number)
    draw_text(pen, string, family, weight, size, x, y, tracking)
    return f'<path fill="{fill}" d="{pen.getCommands()}"/>'


def card_text(string, family, weight, size, x, y, fill, tracking=0):
    """Put the visible left edge at x. Return the path and the right edge."""
    pen = BoundsPen(load_font(family, weight)[0])
    draw_text(pen, string, family, weight, size, 0, 0, tracking)
    left, _, right, _ = pen.bounds
    assert x + right - left <= 742, f'too wide for the card: {string}'
    return text(string, family, weight, size, x - left, y, fill, tracking), x + right - left


# --- The mark: a page with a dot and an m cut out

def union(first, *others):
    for path in others:
        first = pathops.op(first, path, pathops.PathOp.UNION, fix_winding=True)
    return first


def cut(first, *others):
    for path in others:
        first = pathops.op(first, path, pathops.PathOp.DIFFERENCE, fix_winding=True)
    return first


def polygon(*points):
    path = pathops.Path()
    pen = path.getPen()
    pen.moveTo(points[0])
    for point in points[1:]:
        pen.lineTo(point)
    pen.closePath()
    return path


def circle(cx, cy, r):
    k = 0.5522848
    path = pathops.Path()
    pen = path.getPen()
    pen.moveTo((cx + r, cy))
    for curve in [
        ((1, k), (k, 1), (0, 1)),
        ((-k, 1), (-1, k), (-1, 0)),
        ((-1, -k), (-k, -1), (0, -1)),
        ((k, -1), (1, -k), (1, 0)),
    ]:
        pen.curveTo(*((cx + a * r, cy + b * r) for a, b in curve))
    pen.closePath()
    return path


def rounded_box(x, y, w, h, r):
    return union(
        polygon((x + r, y), (x + w - r, y), (x + w - r, y + h), (x + r, y + h)),
        polygon((x, y + r), (x + w, y + r), (x + w, y + h - r), (x, y + h - r)),
        *[circle(a, b, r) for a in (x + r, x + w - r) for b in (y + r, y + h - r)],
    )


def letter_m(x, base, w, h, stem):
    arch = (w + stem) / 2
    r = arch / 2
    top = base - h
    arches = []
    for left in (x, x + w - arch):
        outer = union(
            circle(left + r, top + r, r),
            polygon((left, top + r), (left + arch, top + r), (left + arch, base), (left, base)),
        )
        inner = union(
            circle(left + r, top + r, r - stem),
            polygon((left + stem, top + r), (left + arch - stem, top + r),
                    (left + arch - stem, base + 1), (left + stem, base + 1)),
        )
        arches.append(cut(outer, inner))
    return union(
        *arches,
        polygon((x, top), (x + stem, top), (x + stem, base), (x, base)),
        polygon((x, top), (x + arch / 2, top), (x + arch / 2, top + stem), (x, top + stem)),
    )


def mark(fill):
    page = cut(rounded_box(6, 3, 52, 58, 7), polygon((41, 2), (59, 2), (59, 20)))
    pen = SVGPathPen(None, ntos=number)
    cut(page, circle(17, 48.2, 4.8), letter_m(25, 53, 27, 25, 6.6)).draw(pen)
    return f'<path fill="{fill}" fill-rule="evenodd" d="{pen.getCommands()}"/>'


# --- The pictures

def save(name, title, box, body, scale=1):
    x, y, w, h = box
    (ASSETS / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{number(w * scale)}" height="{number(h * scale)}" '
        f'viewBox="{number(x)} {number(y)} {number(w)} {number(h)}" role="img">'
        f'<title>{html.escape(title, False)}</title>{body}</svg>\n'
    )


def logo(theme):
    style = ('jetbrains-mono', 700, 58)
    tracking = -0.05 * 58
    width = 80 + draw_text(None, 'Mimeish', *style, 0, 0, tracking)
    body = mark(theme['ink']) + text('Mimeish', *style, 80, 52, theme['ink'], tracking)
    return (0, -1, width + 1, 67), body


def big_fact(name, theme):
    ink = theme['ink']

    def code(first, second):
        style = ('jetbrains-mono', 700, 112, 64)
        return card_text(first, *style, 262, ink)[0] + card_text(second, *style, 408, ink)[0]

    match name:
        case 'lookup':
            return code('.jpg', 'image/jpeg')
        case 'dropped-files':
            return code('image/*,', '.pdf')
        case 'registry':
            return code('obsolete:', 'true')
        case 'coverage':
            return card_text('1700+', 'inter', 600, 254, 64, 390, ink, -13)[0]
        case 'data':
            return card_text('IANA', 'inter', 600, 268, 64, 394, ink, -10)[0]
        case 'size':
            figure, right = card_text('~16', 'inter', 600, 280, 64, 398, ink, -14)
            return figure + card_text('kB', 'inter', 500, 72, right + 22, 398, theme['muted'], -1)[0]


def card(name, label, headline, lines, theme):
    muted = theme['muted']
    return ''.join([
        f'<rect x="1.5" y="1.5" width="797" height="717" rx="40" fill="{theme["card"]}" '
        f'stroke="{theme["border"]}" stroke-width="3"/>',
        card_text(label, 'inter', 500, 34, 64, 98, muted)[0],
        big_fact(name, theme),
        f'<path d="M64 484H736" stroke="{theme["line"]}" stroke-width="4"/>',
        card_text(headline, 'inter', 600, 54, 64, 560, theme['ink'], -1.5)[0],
        *[card_text(line, 'inter', 400, 36, 64, 614 + 48 * i, muted, -0.4)[0] for i, line in enumerate(lines)],
    ])


def compress(precision, pattern):
    files = sorted(str(file) for file in ASSETS.glob(pattern))
    subprocess.run(['bunx', SVGO, '--multipass', '-p', str(precision), '-q', *files], check=True)


def main():
    for mode, theme in THEMES.items():
        save(f'mimeish-logo-{mode}.svg', 'Mimeish', *logo(theme), scale=2)
        for name, label, headline, lines, fact in CARDS:
            title = f'{label}: {fact}. {headline} {" ".join(lines)}'
            save(f'card-{name}-{mode}.svg', title, (-16, -16, 832, 752), card(name, label, headline, lines, theme))
    compress(2, 'mimeish-logo-*.svg')
    compress(1, 'card-*.svg')


main()
