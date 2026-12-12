# TYPE.md — the fonts, measured

(WOFF2 output varies by a few hundred bytes between runs of the encoder; KB figures are stable.)

Every number here was produced by a script in this repo and can be reproduced:
`npm run fonts` (scripts/fonts/*) and `python3 scripts/qa/measure.py`
(results in scripts/qa/results.json).

## 0.1 What a variable font is — and what these ones contain

One file, one or more **axes**; each axis has a minimum, a default and a
maximum, and the renderer interpolates any value in between. Registered axes
(lowercase tags) have meanings fixed by the spec; a designer can add their own
(uppercase tags).

**Discovered from the files, not from documentation.** Browsers expose no API
that lists a font's axes, so `scripts/fonts/sfnt.mjs` reads them: a ~180-line
parser written against the OpenType spec (no opentype.js/fontkit) for the
`name`, `fvar`, `cmap`, `OS/2`, `hhea`, `GSUB` and `GPOS` tables. It reads the
exact subset that is served and writes `src/data/fonts/<slug>.json`, which is
what the tester's sliders are generated from.

| Family (placeholder) | Tag | Name in file | Min | Default | Max | Kind |
|---|---|---|---|---|---|---|
| Tramo (Bitter) | `wght` | Weight | 100 | **100** | 900 | registered |
| Cruce (Open Sans) | `wght` | Weight | 300 | 400 | 800 | registered |
| Cruce (Open Sans) | `wdth` | Width | 75 | **100** | 100 | registered |
| Pauta (DM Sans) | `opsz` | Optical size | 9 | 9 | 40 | registered |
| Pauta (DM Sans) | `wght` | Weight | 100 | 400 | 1000 | registered |
| Glosa (Gelasio) | `wght` | Weight | 400 | 400 | 700 | registered |
| Rótulo (Montserrat) | `wght` | Weight | 100 | **100** | 900 | registered |
| Counter UI (Roboto subset) | `wght` | Weight | 400 | 400 | 650 | registered (we limited it; `wdth` pinned at 100) |

Things only the file told us:

- **Tramo and Rótulo default to Thin (100).** Anything that relies on the
  default instance — `font-variation-settings` without `wght`, a canvas drawing
  without a weight — renders hairlines. The tester therefore starts at 400, and
  the "Default" button on each slider says the file's default honestly.
- **Cruce's width axis only narrows**: default 100 is also the maximum.
- **Pauta's weight goes to 1000**, beyond CSS's usual 900.
- No custom (uppercase) axes in these five. The tester supports them anyway:
  the slider label is the axis name from the `name` table and is marked
  "custom axis" when the tag is not registered.
- Named instances: Tramo/Pauta/Rótulo 9 each (Thin…Black), Glosa 4
  (Regular…Bold), Cruce 10 (five weights × normal/condensed). These drive the
  "Named instance" picker and the snap.

## 0.2 The file-size argument, measured

Tramo, roman + italic, Regular/Medium/Bold/Black, Latin subset, no hinting,
WOFF2, identical pipeline for both sides (`scripts/fonts/measure.py`):

| | Files | Total |
|---|---|---|
| Static instances (400/500/700/900 × roman/italic) | 8 × 26–28 KB | **212 KB** |
| Variable (roman + italic, every weight 100–900) | 2 × 48 KB | **95 KB** |

The variable set is **45%** of the static set and contains every weight, not
four. One variable file (48 KB) is bigger than one static file (27 KB): the
saving starts at the second weight.

Served sizes per family (WOFF2):

| Family | Source TTF | Text subset (roman) | Text subset (italic) | Full (characters page) |
|---|---|---|---|---|
| Tramo | 321 KB | 49 KB | 48 KB | 106 KB |
| Cruce | 520 KB | 97 KB | 110 KB | 260 KB |
| Pauta | 235 KB | 75 KB | 92 KB | 85 KB |
| Glosa | 165 KB | 38 KB | 43 KB | 68 KB |
| Rótulo | 727 KB | 61 KB | 65 KB | 198 KB |
| Counter UI | 477 KB | **24 KB** (126 characters) | — | — |

## 0.3 `font-weight` versus `font-variation-settings`

- `font-weight: 450` maps to the `wght` axis through the `@font-face`
  `font-weight: 100 900` range. It is a normal property: it **inherits**,
  **composes** with other properties, **animates/transitions** predictably, and
  makes `<strong>`/`bold` work. Same for `font-stretch` → `wdth`,
  `font-style: oblique` → `slnt`, and `font-optical-sizing: auto` → `opsz`
  (the browser picks the optical size from the font size).
- `font-variation-settings: "wght" 450` is low level: a single declaration that
  **overrides everything** — including `font-weight` and automatic optical
  sizing — and **does not merge**: setting `"wdth" 80` on a child silently
  drops the parent's `"wght" 450`. It is the cause of bugs that look like "the
  font is ignoring me".

**The rule this site follows:**

1. Everywhere text simply has a weight or style — interface, waterfall,
   paragraphs, pairing, journal — use `font-weight`, `font-stretch` and
   `font-optical-sizing: auto`. Never `font-variation-settings`.
2. Use `font-variation-settings` **only on leaf specimen elements** (the tester
   panes, the mini tester, the big word, feature demos) where **every axis is
   set at once from one source**, through custom properties:
   `font-variation-settings: "opsz" var(--ax-opsz), "wght" var(--ax-wght)`.
   Nothing inherits from those elements, so nothing can be overridden by
   surprise; and it is the only way to set `opsz` independently of size, which
   the tester must do.

## 0.4 Font loading

- **Declared in CSS, loaded by use.** All five families are declared with
  `@font-face` in `src/styles/fonts.css` (generated). A browser downloads a
  face only when text on the page uses it, so declaring five costs nothing and
  a specimen still shows its face **with JavaScript off** (checked: see 8.x in
  README).
- **The loading API.** `src/lib/fonts.js` uses `document.fonts.load()` to wait
  for a CSS-declared face (with a timeout, reporting `ready` or `failed`), and
  **creates faces in JavaScript** for the full character sets:
  `new FontFace('Tramo Full', 'url(...tramo-full.woff2)', {weight, stretch})`
  → `face.load()` → `document.fonts.add(face)`. That runs only when the
  characters page or a glyph search needs it.
- **While a font loads**, the browser either hides text (block period) or shows
  a fallback and swaps (swap period); `font-display` chooses. A specimen that
  hides its words for three seconds is broken, and one that reflows when the
  font arrives is unacceptable on a site about type. So: `font-display: swap`
  **plus** metric-matched fallbacks (0.5), so the swap changes the letterforms
  and nothing else. The loading state is deliberate: the fallback is shown
  dimmed (35% opacity) with "Loading Cruce · 97 KB…" — not a grey box, because
  the page is about letterforms and the fallback already holds their exact
  space.

## 0.5 / 3.4 Metric overrides and layout shift

For each face, a fallback `@font-face` built from a local font (Arial or Times
New Roman) with `size-adjust`, `ascent-override`, `descent-override` and
`line-gap-override`, computed by `measure.py` from the real font's `hhea`
metrics and its average advance width over English letter frequencies, at the
instance the page renders (Regular; 14pt optical size for Pauta). Measured
against Liberation Sans/Serif, which share Arial's and Times New Roman's
metrics exactly.

| Face | Fallback | size-adjust | ascent | descent | line-gap |
|---|---|---|---|---|---|
| Tramo | Times New Roman | 115.49% | 80.96% | 22.95% | 0% |
| Cruce | Arial | 105.79% | 101.04% | 27.69% | 0% |
| Pauta | Arial | 105.62% | 93.92% | 29.35% | 0% |
| Glosa | Times New Roman | 109.80% | 84.50% | 31.13% | 0% |
| Rótulo | Arial | 114.11% | 84.83% | 22.00% | 0% |
| Counter UI | Arial | 100.33% | 92.47% | 24.33% | 0% |

**Before and after**, the same 17px paragraph (`line-height: normal`, 340px
wide) swapped from fallback to the real face (`scripts/qa/frames.py`,
`swap_harness`):

| Face | Raw fallback: height before → after | CLS of the swap | Matched fallback: before → after | CLS |
|---|---|---|---|---|
| Tramo | 100 → 126 px | 0.0024 | 126 → 126 px | **0** |
| Cruce | 100 → 138 px | 0.0041 | 138 → 138 px | **0** |
| Pauta | 100 → 132 px | 0.0032 | 132 → 132 px | **0** |
| Glosa | 100 → 110 px | 0.0007 | 110 → 110 px | **0** |
| Rótulo | 100 → 120 px | 0.0017 | 120 → 120 px | **0** |

(The CLS numbers are small because the test box is a small part of the
viewport; the height change — up to 38% — is what a full page of text would do.)

**Per page**, with every font response delayed 900ms so the swap happens after
first paint, 375×812 (results.json → `pages`):

| Page | CLS | Font files fetched |
|---|---|---|
| `/` | 0 | ui, tramo-text (**2**) |
| `/typefaces` | 0 | ui (1) |
| `/typefaces/tramo` | 0.0005 | ui, tramo, pauta (pairing) |
| `/typefaces/cruce` | 0.0041 | ui, cruce, tramo (pairing) |
| `/typefaces/pauta` | 0.0004 | ui, pauta, glosa (pairing) |
| `/typefaces/glosa` | 0.0006 | ui, glosa, cruce (pairing) |
| `/typefaces/rotulo` | 0.0003 | ui, rotulo, tramo (pairing) |
| `/tester` | 0 | ui, tramo |
| `/journal/why-we-start…` | 0.0048 | ui, tramo |
| `/licensing` | 0 | ui |
| `/typefaces/tramo/characters` | ≈0.0001 | ui, tramo, tramo-full |

All under 0.01. The residue is horizontal: wrapped interface text (the credit
line, the journal's first paragraph) breaking at a slightly different word,
because a single `size-adjust` matches the *average* width, not every word.
The first version of the specimen measured 0.049 — not from the font swap but
from a "Loading…" label that added a line to the caption and then removed it.
Fixed by putting the status in the same span as the axis readout.

## 3.1 The UI font versus the specimen fonts

| | UI font | Specimen fonts |
|---|---|---|
| Size | 24 KB, 126 characters | 38–110 KB text subsets; 68–260 KB full |
| Loading | `<link rel=preload>` in every page | never preloaded; fetched when used |
| Blocks anything? | no (`swap` + matched fallback) | no |

Loading order on a specimen: HTML (prerendered) → CSS + UI font (preloaded,
in parallel) → the family's text subset when the big word lays out → the
pairing face when its section renders → the full set only on the characters
page.

## 3.2 Subsetting

UI font: Roboto (477 KB TTF) → instanced to `wdth 100`, `wght 400–650`,
subset to the 126 characters the interface prints, hinting dropped, renamed
"Counter UI" → **24 KB WOFF2**. Command in ASSETS.md.

**Can a specimen font be subset?** Partly. The specimen, tester, features and
in-use pages need Latin text and every OpenType feature, so they get a **text
subset** (Basic Latin, Latin-1, Latin Extended-A, punctuation, €; all axes and
features kept). The characters page must show *every* glyph, so it gets the
**full** file. Two versions of the same face, under two family names ("Tramo"
and "Tramo Full"), and the decision of which page gets which is in the table
in 3.1.

## 3.5 The preload budget

**Home page: 2 font files** (Counter UI + Tramo for the one live line). The
five family names on the home page and the typefaces index are SVG outlines
generated from the fonts at build time (`scripts/fonts/art.py`, HarfBuzz-shaped
so kerning is right): 1.7–3.9 KB of path data each, about 11 KB for all five,
instead of ~330 KB of fonts. That was the design change the budget forced.

## 3.6 Caching

See DECISIONS.md: fonts are served from `/fonts/v1/…` with
`Cache-Control: public, max-age=31536000, immutable`.

## 3.7 The cost of animating an axis at display size

The big word (≈130px on a 375px phone, wider on desktop) moving through its
axis for 2.4s, measured with requestAnimationFrame deltas, 375×812 at 2× DPR,
Chrome with **CPU throttled 4× and 6×** (results.json → `frames`):

| Animation | 4× CPU: median / p95 frame | 6× CPU: median / p95 | Frames over 20ms (6×) |
|---|---|---|---|
| Tramo, weight 100→900 | 16.7 / 16.8 ms | 16.7 / 16.7 ms | 0% |
| Cruce, width 75→100 | 16.7 / 16.7 ms | 16.7 / 16.7 ms | 0% |
| Pauta, optical size 9→40 | 16.7 / 16.7 ms | 16.7 / 16.7 ms | 0.5% |

So the orchestrated moment is allowed at full display size. **Caveat:** CPU
throttling slows the main thread, not the GPU/raster threads, and this machine
rasterises far faster than a cheap phone. The number to trust is the one from a
real slow phone; README lists it as still to measure.
