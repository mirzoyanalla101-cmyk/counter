# ASSETS.md — every font, its designer, its licence, and how it was made

Counter is fictional. **None of these typefaces was made by Counter.** Each is
shown as a placeholder for an invented family, and credited on every page of
that family, in the footer of every page, on `/legal`, and here.

## Fonts

| Shown as | Real typeface | Designer(s) | Licence | Source | Files served |
|---|---|---|---|---|---|
| Tramo | **Bitter** (variable, wght) | Sol Matas (Huerta Tipográfica) and the Bitter Project Authors | SIL OFL 1.1, Reserved Font Name "Bitter Pro" | https://github.com/solmatas/BitterPro | `public/fonts/v1/tramo/` |
| Cruce | **Open Sans** (variable, wght + wdth) | Steve Matteson; variable version by the Monotype Design Team (name table: "Monotype Design Team") | SIL OFL 1.1 | https://github.com/googlefonts/opensans | `public/fonts/v1/cruce/` |
| Pauta | **DM Sans** (variable, opsz + wght) | Colophon Foundry; based on Poppins by Jonny Pinhorn (Indian Type Foundry) | SIL OFL 1.1 | https://github.com/googlefonts/dm-fonts | `public/fonts/v1/pauta/` |
| Glosa | **Gelasio** (variable, wght) | Eben Sorkin (Sorkin Type) | SIL OFL 1.1 | https://github.com/SorkinType/Gelasio | `public/fonts/v1/glosa/` |
| Rótulo | **Montserrat** (variable, wght) | Julieta Ulanovsky, with Sol Matas, Juan Pablo del Peral, Jacques Le Bailly | SIL OFL 1.1 | https://github.com/JulietaUla/Montserrat | `public/fonts/v1/rotulo/` |
| Counter UI (interface) | **Roboto** (variable, subset) | Christian Robertson (Google) | SIL OFL 1.1 | https://github.com/googlefonts/roboto-classic | `public/fonts/v1/ui/` |

The source TTFs (in `fonts-src/`) came from the Google Fonts distribution of
each project, each with its own `OFL.txt`. Designer and licence were checked
against the fonts' own `name` tables (IDs 0, 9, 13), which the build reads and
stores in `src/data/fonts/<slug>.json` (`designerInFile`, `licenceInFile`,
`copyrightInFile`) — `/legal` prints the copyright line from the file itself.

## Licence check (8.1 / 8.2)

Read, not assumed — SIL Open Font License 1.1:

- **Self-hosting and web use**: permitted. The OFL allows use, embedding and
  redistribution of the fonts, alone or bundled with software.
- **Modification (subsetting, instancing, dropping hinting)**: permitted,
  *with conditions*:
  - **Reserved Font Names** may not be used by a modified version. Bitter
    reserves "Bitter Pro"; our subsets are named "Bitter" internally and
    "Tramo" in CSS — not "Bitter Pro". The other four declare no RFN in their
    OFL.txt. (Source Sans 3, considered for the interface, reserves "Source";
    that is one reason the interface uses Roboto instead.)
  - The modified UI font is renamed internally to "Counter UI" (name IDs 1, 4,
    6, 16) to make clear it is not the original Roboto.
- **The licence must travel with the files**: every `public/fonts/v1/<slug>/`
  folder contains its `OFL.txt`; the credit lines link to it.
- **The fonts may not be sold by themselves.** Nothing is sold: Counter is
  fictional, the calculator produces no licence, and **no font files are
  handed out as "trials"** (`/trials` explains why, 8.3). The fonts are
  downloadable only in the sense every web font is: the browser fetches them
  to display the page, as the OFL allows.

## Subsetting commands (3.2)

All in `scripts/fonts/build.py` (fontTools 4.x, `pip install fonttools brotli`),
run with `npm run fonts`. Equivalent one-off commands:

```sh
# Specimen text subset (per family): Latin, every axis and feature kept
pyftsubset "fonts-src/bitter/Bitter[wght].ttf" \
  --unicodes="U+0020-007E,U+00A0-00FF,U+0100-017F,U+0218-021B,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2215,U+FB01-FB02" \
  --layout-features='*' --name-IDs='*' --no-hinting --desubroutinize \
  --flavor=woff2 --output-file=public/fonts/v1/tramo/tramo-text.woff2

# Full character set (characters page): every glyph
pyftsubset "fonts-src/bitter/Bitter[wght].ttf" --glyphs='*' \
  --layout-features='*' --name-IDs='*' --no-hinting --flavor=woff2 \
  --output-file=public/fonts/v1/tramo/tramo-full.woff2

# Interface font: pin width, limit weight, keep only what the UI prints, rename
fonttools varLib.instancer "fonts-src/roboto/Roboto[wdth,wght].ttf" wdth=100 wght=400:650 -o /tmp/ui.ttf
# (build.py then renames the family to "Counter UI")
pyftsubset /tmp/ui.ttf --text-file=ui-chars.txt --layout-features='*' \
  --no-hinting --flavor=woff2 --output-file=public/fonts/v1/ui/counter-ui.woff2
```

Before → after: Roboto 477 KB TTF → 24 KB WOFF2 (126 characters). Specimen
sizes per family are in TYPE.md 0.2.

## Everything else generated from the fonts

| File | Made by | What |
|---|---|---|
| `src/data/fonts/<slug>.json` | `scripts/fonts/read-font.mjs` + `sfnt.mjs` (own parser) | Axes, named instances, features and the characters each changes, metrics, credits from the name table |
| `public/data/glyphs/<slug>.json` | `read-font.mjs` + `names.py` | Every code point with its Unicode name and category; stylistic-alternate coverage |
| `public/data/coverage.json` | `names.py` | Code-point ranges per family (glyph search) |
| `src/data/fallbacks.json`, `src/styles/fonts.css` | `measure.py`, `css.mjs` | Metric-override fallbacks and `@font-face` rules |
| `src/data/namepaths.json` | `art.py` (HarfBuzz + fontTools pens) | Family names as SVG outlines; widths of each big word |
| `public/cards/*.png` | `art.py` (Pillow) | 1200×630 share cards showing each family's letterforms, with credit |

## Images and media

None besides the generated share cards and the favicon (drawn by hand as SVG).
No photographs, no stock, nothing on Blob/Cloudinary — the brief allowed it,
the site did not need it.
