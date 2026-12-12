"""Measurements that TYPE.md quotes. Writes scripts/fonts/out/measure.json and
src/data/fallbacks.json (the metric overrides the CSS uses).

  python3 scripts/fonts/measure.py

1. Variable vs static: Tramo (Bitter) as one variable roman + one variable italic,
   against the static instances a site would otherwise ship: Regular, Medium,
   Bold, Black in roman and italic. Both sides go through the same pipeline
   (same subset, no hinting, WOFF2), so the comparison is like for like.
2. Metric overrides: for each family, ascent/descent/line-gap and size-adjust
   for a local fallback (Arial for sans, Times New Roman for serif), measured
   against Liberation Sans / Liberation Serif, which share Arial's and Times
   New Roman's advance widths and vertical metrics exactly.
"""
import io, json, os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'fonts-src')
FAMILIES = json.load(open(os.path.join(ROOT, 'src', 'data', 'families.json')))
TEXT = 'U+0020-007E,U+00A0-00FF,U+0100-017F,U+2000-206F,U+20AC'
LIB = '/usr/share/fonts/truetype/liberation/'
FALLBACK = {'sans': ('Arial', LIB + 'LiberationSans-Regular.ttf'),
            'serif': ('Times New Roman', LIB + 'LiberationSerif-Regular.ttf')}
# English letter frequencies (per 1000, space included) for a width that matches
# running text rather than the alphabet.
FREQ = {' ': 180, 'e': 102, 't': 75, 'a': 65, 'o': 62, 'i': 57, 'n': 57, 's': 53,
        'h': 49, 'r': 49, 'd': 35, 'l': 33, 'u': 23, 'c': 23, 'm': 20, 'w': 19,
        'f': 18, 'g': 16, 'y': 16, 'p': 15, 'b': 12, 'v': 8, 'k': 6, 'j': 1,
        'x': 1, 'q': 1, 'z': 1}


def woff2_size(font, unicodes=TEXT):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.hinting = False
    s = subset.Subsetter(o); s.populate(unicodes=subset.parse_unicodes(unicodes)); s.subset(font)
    font.flavor = 'woff2'; b = io.BytesIO(); font.save(b); return len(b.getvalue())


def fresh(font):
    b = io.BytesIO(); font.save(b); b.seek(0); return TTFont(b)


def variable_vs_static(fam):
    s = fam['source']; out = {'variable': {}, 'static': {}}
    for style in ('roman', 'italic'):
        path = os.path.join(SRC, s['dir'], s[style])
        out['variable'][style] = woff2_size(TTFont(path))
        for w in (400, 500, 700, 900):
            inst = instancer.instantiateVariableFont(TTFont(path), {'wght': w})
            out['static'][f'{style}-{w}'] = woff2_size(fresh(inst))
    out['variable_total'] = sum(out['variable'].values())
    out['static_total'] = sum(out['static'].values())
    return out


def avg_width(font):
    cmap = font.getBestCmap(); hmtx = font['hmtx']; upm = font['head'].unitsPerEm
    total = sum(f * hmtx[cmap[ord(c)]][0] for c, f in FREQ.items())
    return total / sum(FREQ.values()) / upm


def overrides(fam):
    src = TTFont(os.path.join(SRC, fam['source']['dir'], fam['source']['roman']))
    # Measure at the instance the page actually renders first: Regular, and the
    # 14pt optical size where there is one. (Several defaults here are Thin.)
    pin = {'wght': 400, 'opsz': 14, 'wdth': 100}
    loc = {a.axisTag: min(max(pin.get(a.axisTag, a.defaultValue), a.minValue), a.maxValue)
           for a in src['fvar'].axes}
    f = fresh(instancer.instantiateVariableFont(src, loc))
    local, fpath = FALLBACK[fam['source']['fallback']]
    fb = TTFont(fpath)
    size_adjust = avg_width(f) / avg_width(fb)
    upm = f['head'].unitsPerEm; hh = f['hhea']
    pct = lambda v: round(v / upm / size_adjust * 100, 2)
    return {'local': local, 'sizeAdjust': round(size_adjust * 100, 2),
            'ascent': pct(hh.ascent), 'descent': pct(abs(hh.descent)),
            'lineGap': pct(hh.lineGap)}


if __name__ == '__main__':
    tramo = next(f for f in FAMILIES if f['slug'] == 'tramo')
    report = {'variable_vs_static_tramo': variable_vs_static(tramo)}
    fallbacks = {fam['slug']: overrides(fam) for fam in FAMILIES}
    fallbacks['ui'] = overrides({'source': {'dir': 'roboto', 'roman': 'Roboto[wdth,wght].ttf',
                                            'fallback': 'sans'}})
    report['fallbacks'] = fallbacks
    os.makedirs(os.path.join(ROOT, 'scripts', 'fonts', 'out'), exist_ok=True)
    json.dump(report, open(os.path.join(ROOT, 'scripts', 'fonts', 'out', 'measure.json'), 'w'), indent=2)
    json.dump(fallbacks, open(os.path.join(ROOT, 'src', 'data', 'fallbacks.json'), 'w'), indent=2)
    print(json.dumps(report, indent=2))
