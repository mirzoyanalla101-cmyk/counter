"""Build every font file the site serves, from the OFL sources in fonts-src/.

  python3 scripts/fonts/build.py

For each specimen family it writes, into public/fonts/v1/<slug>/:
  <slug>-text.woff2         Latin subset, every axis and OpenType feature kept.
                            Used by the specimen, tester, features and in-use pages.
  <slug>-text-italic.woff2  The same subset of the italic, loaded only when asked for.
  <slug>-full.woff2         Every glyph. Used only by the characters page.
  OFL.txt                   The licence travels with the files (OFL 1.1, section 2).

And the interface font, public/fonts/v1/ui/counter-ui.woff2: Roboto pinned to
wdth 100, wght limited to 400-650, subset to the ~100 characters the interface
uses. Renamed internally because it is a modified version (OFL 1.1, RFN rules
do not apply to Roboto, but the name change keeps it unambiguous).
"""
import json, os, shutil, sys
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'fonts-src')
OUT = os.path.join(ROOT, 'public', 'fonts', 'v1')  # bump v1 when any file changes: served immutable
FAMILIES = json.load(open(os.path.join(ROOT, 'src', 'data', 'families.json')))

# Latin text subset: Basic Latin, Latin-1, Latin Extended-A, general punctuation,
# euro, trademark, arrows, minus, fi/fl. Enough for Western and Central European text.
TEXT_UNICODES = 'U+0020-007E,U+00A0-00FF,U+0100-017F,U+0218-021B,U+02C6,U+02DA,U+02DC,' \
                'U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2215,U+FB01-FB02'

# Everything the interface itself prints. Kept in sync by hand with the UI copy.
UI_TEXT = (''.join(chr(c) for c in range(0x20, 0x7f)) +
           '–—‘’“”…€·×→←↗ÁÉÍÓÚáéíóúÑñÀàÇçÒò')


def options(unicodes=None, text=None):
    o = subset.Options()
    o.flavor = 'woff2'
    o.layout_features = ['*']
    o.name_IDs = ['*']
    o.name_languages = ['*']
    o.notdef_outline = True
    o.hinting = False          # variable TrueType hinting is large and macOS/iOS ignore it
    o.desubroutinize = True
    return o


def subset_to(src, dst, unicodes=None, text=None, font=None, keep_ttf=None):
    f = font or TTFont(src)
    o = options()
    s = subset.Subsetter(o)
    if unicodes:
        s.populate(unicodes=subset.parse_unicodes(unicodes))
    elif text:
        s.populate(text=text)
    else:
        s.populate(glyphs=f.getGlyphOrder())
    s.subset(f)
    if keep_ttf:  # an unserved TTF copy, so read-font.mjs reads exactly what ships
        f.flavor = None
        f.save(keep_ttf)
    f.flavor = 'woff2'
    f.save(dst)
    return os.path.getsize(dst)


def build_family(fam):
    s = fam['source']
    d = os.path.join(OUT, fam['slug'])
    os.makedirs(d, exist_ok=True)
    roman = os.path.join(SRC, s['dir'], s['roman'])
    italic = os.path.join(SRC, s['dir'], s['italic'])
    out = os.path.join(ROOT, 'scripts', 'fonts', 'out')
    os.makedirs(out, exist_ok=True)
    sizes = {
        'source_ttf': os.path.getsize(roman),
        'text': subset_to(roman, os.path.join(d, f"{fam['slug']}-text.woff2"), TEXT_UNICODES,
                          keep_ttf=os.path.join(out, f"{fam['slug']}-text.ttf")),
        'text_italic': subset_to(italic, os.path.join(d, f"{fam['slug']}-text-italic.woff2"), TEXT_UNICODES),
        'full': subset_to(roman, os.path.join(d, f"{fam['slug']}-full.woff2"),
                          keep_ttf=os.path.join(out, f"{fam['slug']}-full.ttf")),
    }
    shutil.copy(os.path.join(SRC, s['dir'], 'OFL.txt'), os.path.join(d, 'OFL.txt'))
    return sizes


def rename(font, family):
    name = font['name']
    for rec in list(name.names):
        if rec.nameID in (1, 4, 16):
            rec.string = family
        elif rec.nameID == 6:
            rec.string = family.replace(' ', '')
        elif rec.nameID in (3, 21, 22, 25):
            name.removeNames(nameID=rec.nameID)


def build_ui():
    d = os.path.join(OUT, 'ui')
    os.makedirs(d, exist_ok=True)
    src = os.path.join(SRC, 'roboto', 'Roboto[wdth,wght].ttf')
    before = os.path.getsize(src)
    f = TTFont(src)
    f = instancer.instantiateVariableFont(f, {'wdth': 100, 'wght': (400, 650)})
    rename(f, 'Counter UI')
    tmp = os.path.join(d, '_tmp.ttf')
    f.save(tmp)              # round-trip: the subsetter wants a freshly parsed font
    f = TTFont(tmp)
    os.remove(tmp)
    dst = os.path.join(d, 'counter-ui.woff2')
    after = subset_to(None, dst, text=UI_TEXT, font=f)
    shutil.copy(os.path.join(SRC, 'roboto', 'OFL.txt'), os.path.join(d, 'OFL.txt'))
    return {'source_ttf': before, 'subset_woff2': after, 'characters': len(set(UI_TEXT))}


if __name__ == '__main__':
    report = {'ui': build_ui()}
    for fam in FAMILIES:
        report[fam['slug']] = build_family(fam)
        print(fam['slug'], report[fam['slug']])
    print('ui', report['ui'])
    os.makedirs(os.path.join(ROOT, 'scripts', 'fonts', 'out'), exist_ok=True)
    json.dump(report, open(os.path.join(ROOT, 'scripts', 'fonts', 'out', 'sizes.json'), 'w'), indent=2)
    json.dump(report, open(os.path.join(ROOT, 'src', 'data', 'sizes.json'), 'w'), indent=1)  # the UI quotes file sizes
