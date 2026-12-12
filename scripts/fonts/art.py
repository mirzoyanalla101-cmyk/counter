"""Static artwork made from the fonts themselves.

  python3 scripts/fonts/art.py

1. src/data/namepaths.json - each family's name as SVG outlines, shaped with
   HarfBuzz (so kerning is right) and drawn from the glyph outlines. The home
   page and the typefaces index show all five faces this way, for a few hundred
   bytes each, instead of fetching five font files (budget: two fonts on home).
2. public/cards/<slug>.png and public/cards/counter.png - 1200x630 share cards
   that show the letterforms, not a logo.
"""
import json, os
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'fonts-src')
FAMILIES = json.load(open(os.path.join(ROOT, 'src', 'data', 'families.json')))
SHOW = {f['slug']: f['display'] for f in FAMILIES}   # the resting "display" setting of each face
PAPER, INK, MUTED = (243, 240, 232), (22, 20, 15), (92, 86, 76)


def advance_em(path, text, loc):
    face = hb.Face(hb.Blob.from_file_path(path)); font = hb.Font(face)
    font.set_variations(loc)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(font, buf, {'kern': True, 'liga': True})
    return sum(p.x_advance for p in buf.glyph_positions) / face.upem


def word_widths(fam, path):
    """Width of the big word, in em, at rest and at both ends of the animated
    axis: the specimen sizes the word so its widest state still fits."""
    axes = {a.axisTag: a for a in TTFont(path)['fvar'].axes}
    a = axes[fam['animateAxis']]
    rest = {t: SHOW[fam['slug']].get(t, x.defaultValue) for t, x in axes.items()}
    out = {'rest': advance_em(path, fam['bigWord'], rest)}
    for end, v in (('min', a.minValue), ('max', a.maxValue)):
        out[end] = advance_em(path, fam['bigWord'], {**rest, a.axisTag: v})
    out['widest'] = max(out.values())
    return {k: round(v, 3) for k, v in out.items()}


def svg_path(path, text, loc):
    blob = hb.Blob.from_file_path(path)
    face = hb.Face(blob); font = hb.Font(face)
    font.set_variations(loc)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(font, buf, {'kern': True, 'liga': True})
    tt = TTFont(path)
    from fontTools.varLib.instancer import instantiateVariableFont
    inst = instantiateVariableFont(tt, loc)
    gs = inst.getGlyphSet(); order = inst.getGlyphOrder()
    pen = SVGPathPen(gs, ntos=lambda n: str(round(n)))
    x = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        tp = TransformPen(pen, (1, 0, 0, -1, x + pos.x_offset, -pos.y_offset))
        gs[order[info.codepoint]].draw(tp)
        x += pos.x_advance
    upm = inst['head'].unitsPerEm
    asc, desc = inst['hhea'].ascent, inst['hhea'].descent
    return {'d': pen.getCommands(), 'viewBox': f'0 {-asc} {x} {asc - desc}', 'upm': upm}


def vfont(fam, size):
    path = os.path.join(SRC, fam['source']['dir'], fam['source']['roman'])
    f = ImageFont.truetype(path, size)
    axes = TTFont(path)['fvar'].axes
    f.set_variation_by_axes([SHOW[fam['slug']].get(a.axisTag, a.defaultValue) for a in axes])
    return f


def card(fam, out):
    s = fam['source']
    img = Image.new('RGB', (1200, 630), PAPER)
    d = ImageDraw.Draw(img)
    big = vfont(fam, 190)
    ui = ImageFont.truetype(os.path.join(SRC, 'roboto', 'Roboto[wdth,wght].ttf'), 34)
    small = ImageFont.truetype(os.path.join(SRC, 'roboto', 'Roboto[wdth,wght].ttf'), 22)
    word = fam['bigWord']
    size = 190
    while d.textlength(word, font=big) > 1080:
        size -= 6
        big = vfont(fam, size)
    d.text((60, 300), word, font=big, fill=INK, anchor='ls')
    d.text((60, 400), 'Aa Bb Gg Rr 0123 &', font=vfont(fam, 64), fill=INK, anchor='ls')
    d.line((60, 470, 1140, 470), fill=(200, 194, 182), width=2)
    d.text((60, 520), f"{fam['name']} — {fam['for']}", font=ui, fill=INK, anchor='ls')
    d.text((60, 572), f"Counter is a fictional foundry. Shown: {s['font']} by {s['designer'].split(',')[0].split(';')[0]}, {s['licence'].replace('SIL ', '')}.",
           font=small, fill=MUTED, anchor='ls')
    img.save(out)


def home_card(out):
    img = Image.new('RGB', (1200, 630), PAPER); d = ImageDraw.Draw(img)
    y = 120
    for fam in FAMILIES:
        s = fam['source']
        f = vfont(fam, 78)
        d.text((60, y), fam['name'], font=f, fill=INK, anchor='ls')
        d.text((560, y), fam['for'], font=ImageFont.truetype(os.path.join(SRC, 'roboto', 'Roboto[wdth,wght].ttf'), 26), fill=MUTED, anchor='ls')
        y += 96
    d.text((60, 600), 'Counter — type for the small end. A fictional foundry; typefaces shown are open-licence placeholders.',
           font=ImageFont.truetype(os.path.join(SRC, 'roboto', 'Roboto[wdth,wght].ttf'), 22), fill=MUTED, anchor='ls')
    img.save(out)


if __name__ == '__main__':
    paths = {}
    os.makedirs(os.path.join(ROOT, 'public', 'cards'), exist_ok=True)
    for fam in FAMILIES:
        p = os.path.join(SRC, fam['source']['dir'], fam['source']['roman'])
        paths[fam['slug']] = svg_path(p, fam['name'], SHOW[fam['slug']])
        paths[fam['slug']]['word'] = word_widths(fam, p)
        card(fam, os.path.join(ROOT, 'public', 'cards', f"{fam['slug']}.png"))
    home_card(os.path.join(ROOT, 'public', 'cards', 'counter.png'))
    json.dump(paths, open(os.path.join(ROOT, 'src', 'data', 'namepaths.json'), 'w'), separators=(',', ':'))
    print({k: len(v['d']) for k, v in paths.items()})
