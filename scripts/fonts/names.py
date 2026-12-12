"""Adds Unicode names and display categories to public/data/glyphs/<slug>.json.

  python3 scripts/fonts/names.py      (after read-font.mjs)

Node has no Unicode name database; Python's unicodedata does. Names make the
character-set search work by name ("eszett", "per mille").
"""
import json, os, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DIR = os.path.join(ROOT, 'public', 'data', 'glyphs')


def category(cp):
    ch = chr(cp)
    cat = unicodedata.category(ch)
    if unicodedata.decomposition(ch) and cat[0] == 'L':
        return 'Diacritics'
    if cat == 'Lu' or cat == 'Lt':
        return 'Uppercase'
    if cat == 'Ll' or cat == 'Lo' or cat == 'Lm':
        return 'Lowercase'
    if cat[0] == 'N':
        return 'Figures'
    if cat[0] == 'P':
        return 'Punctuation'
    if cat[0] == 'M':
        return 'Marks'
    return 'Symbols'


for f in sorted(os.listdir(DIR)):
    path = os.path.join(DIR, f)
    data = json.load(open(path))
    if 'codepoints' not in data:   # already named; run read-font.mjs to refresh
        continue
    glyphs = []
    for cp in data['codepoints']:
        ch = chr(cp)
        if unicodedata.category(ch) in ('Cc', 'Cf', 'Zs', 'Zl', 'Zp', 'Co', 'Cn'):
            continue
        glyphs.append([cp, unicodedata.name(ch, '').lower(), category(cp)])
    data['glyphs'] = glyphs
    del data['codepoints']
    json.dump(data, open(path, 'w'), separators=(',', ':'))
    print(f, len(glyphs))

# Coverage ranges for every family, for "which of your faces has this character?"
coverage = {}
for f in sorted(os.listdir(DIR)):
    data = json.load(open(os.path.join(DIR, f)))
    cps = sorted(g[0] for g in data['glyphs'])
    ranges, start, prev = [], None, None
    for cp in cps:
        if start is None:
            start = prev = cp
        elif cp == prev + 1:
            prev = cp
        else:
            ranges.append([start, prev]); start = prev = cp
    if start is not None:
        ranges.append([start, prev])
    coverage[data['slug']] = ranges
json.dump(coverage, open(os.path.join(ROOT, 'public', 'data', 'coverage.json'), 'w'), separators=(',', ':'))
