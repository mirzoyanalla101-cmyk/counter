# Counter — the site for a type foundry

A specimen site for **Counter**, a fictional three-person type foundry in
Valencia that makes typefaces "for the small end": interface labels, signs,
footnotes. The typefaces are the product, so the centrepiece is a **type
tester**, and the technical core is **variable fonts**.

> **Counter is fictional. The typefaces are not ours.** Each family is shown
> with a real open-licence font by its real designer, credited on every family
> page and in the footer of every page: Bitter (Sol Matas), Open Sans (Steve
> Matteson), DM Sans (Colophon Foundry, after Poppins by Jonny Pinhorn),
> Gelasio (Eben Sorkin), Montserrat (Julieta Ulanovsky); interface in a Roboto
> subset (Christian Robertson). All SIL OFL 1.1. See ASSETS.md.

React 18 + Vite + react-router-dom · plain CSS · no font library, no component
or animation library · prerendered to static HTML · one Vercel project with an
optional `/api`.

## Documents

| | |
|---|---|
| [FOUNDRY.md](FOUNDRY.md) | The invented foundry, its people and five families, and which real fonts stand in for them |
| [IA.md](IA.md) | Visitors ranked, page inventory and cuts, specimen order (phone first), tester decision, URLs, licence model |
| [DESIGN.md](DESIGN.md) | Both rejection passes, interface-vs-specimen decision, palette, specimen surface, the one bold element, copy |
| [TYPE.md](TYPE.md) | Axes read from the files, variable vs static sizes, font-weight vs font-variation-settings, loading, metric overrides, layout shift, frame costs |
| [ASSETS.md](ASSETS.md) | Every font, designer, licence, source, licence check, subsetting commands |
| [DECISIONS.md](DECISIONS.md) | Caching, prerendering, own font parser, tester hot path, no virtualisation, API |
| [MOTION.md](MOTION.md) | The engine, the inventory, the orchestrated moment, reduced motion |

## Run it

```sh
npm install
npm run dev          # http://localhost:5173
npm test             # contrast, tokens, file length, tester/pricing logic, API
npm run build        # vite build + SSR build + prerender 39 routes, sitemap, 404
npm run serve        # serves dist/ like Vercel (clean URLs, real 404s)
```

The font files, glyph data, share cards and `fonts.css` are already built and
committed. To rebuild them from `fonts-src/` (needs Python 3 with
`pip install fonttools brotli uharfbuzz pillow`): `npm run fonts`.

## Deploy (free, no card)

1. Push to GitHub. 2. In Vercel: *Add New → Project*, import the repo. Vercel
detects Vite; leave the defaults (build `npm run build`, output `dist`).
3. Deploy.

Optional environment variables:

| Variable | Effect |
|---|---|
| `VITE_SITE_URL` | Your real URL (e.g. `https://counter-xyz.vercel.app`) for canonical links, share cards, sitemap. **Set this**, then redeploy |
| `CRON_SECRET` | Protects `/api/jobs/flush` (Vercel's cron sends it automatically) |
| `DATABASE_URL` | Neon connection string: the outbox is stored there (run `api/schema.sql` once). Without it the outbox is in memory and lost on a cold start |
| `RESEND_API_KEY`, `NOTIFY_EMAIL` | The flush job emails queued enquiries to you. Without them it only logs |

## Structure

```
fonts-src/            OFL source fonts, each with its OFL.txt
public/fonts/v1/      served WOFF2s (text subset, italic, full) + OFL.txt per family
public/data/          glyph lists (lazy), coverage ranges for glyph search
public/cards/         share cards generated from the fonts
scripts/fonts/        build.py, measure.py, sfnt.mjs (own OpenType parser), read-font.mjs, names.py, art.py, css.mjs
scripts/qa/           measure.py + frames.py (Chrome measurements), axe.py; results.json
scripts/prerender.mjs static HTML for every route; serve.mjs local server
src/tester/           the tester: Tester, Stage, Editable, controls, state (URL packing), scale, features
src/specimen/         big word, waterfall/paragraphs/pairing, mini tester, glyph detail
src/pages/            one file per page; FamilyPage is the single template for 21 family pages
src/lib/              families, fonts (loading), motion engine, head/metadata, schema.org, pricing
api/                  enquiry, newsletter, jobs/flush; _lib (validation, rate limit, outbox)
```

## Phase checklist

| Phase | Status |
|---|---|
| 0 Format | Axes discovered from the files by our own parser · variable vs static measured (95 KB vs 212 KB) · the font-weight / font-variation-settings rule written · metric overrides measured (paragraph swap: up to 38% height change → 0) |
| 1 IA | 39 routes + 404 after cuts (Glosa and Rótulo get 3 pages) · specimen order defended, phone first · tester on both specimen and own page · one-number licence model |
| 2 Design | Rejection passes · neutral UI font, specimens the only voice · one accent, interactive only · warm paper surface · inversion as a tool · 66-char measure (measured 69 desktop / 40 phone) · tokens, contrast in `npm test` |
| 3 Type system | UI font 477 KB → 24 KB · one family page loads one family (+ its pairing face lower down) · CLS per page < 0.01 · home fetches 2 fonts · immutable font caching · axis animation cost measured |
| 4 Tester | Editable specimen (paste/Enter/Escape handled) · log size slider, size-following leading, tracking, alignment, measure · sliders generated from the font's axes, default marked, named instances + snap, ±1 keys · features only if in the file, each with a before/after demo · CSS-variable hot path · full state in the URL · comparison mode · keyboard + announcements on release · phone design |
| 5 Specimens | 5 specimens from one template · waterfall weighted to 8–16px · paragraphs at 10/12/16 · characters page: groups, search by char/name/code point, copy, metrics overlay · features before/after · in-use (labelled as our settings) · calculator · honest trials · 1,271-word journal piece |
| 6 Motion | One orchestrated moment, measured · nothing ambient · feature cross-fade · tester untransitioned · reduced-motion alternative designed |
| 7 Findability | Prerendered HTML + distinct metadata on all 39 routes · share card per family showing its letterforms · JSON-LD (Organization, Product with price range, Article, BreadcrumbList) · search incl. paste-a-character · API with outbox · credits + fictional notice on every page |

## Measured (on the prerendered build, `scripts/qa/`)

Emulated slow phone: 375×812 @2×, Chrome with 4× (and 6×) CPU slowdown,
1.6 Mbps / 150 ms network for LCP.

| Check | Result |
|---|---|
| LCP, throttled | 764–944 ms on every page measured (target < 2.5 s) |
| CLS with fonts delayed 900 ms | 0 – 0.0048 on every page measured (target < 0.01); characters page 0.0001 after a fix (was 0.34 before reserving space for the glyph list) |
| Tester, dragging size at 300px | 4×: median 16.7 ms, p95 16.8 ms, 0% frames over 20 ms · 6×: p95 33 ms, 6% over 20 ms |
| Tester, dragging weight at 200px | 4× and 6×: median/p95 16.7 ms, 0% over 20 ms |
| Big word axis sweep (Tramo/Cruce/Pauta) | 4× and 6×: p95 ≤ 16.8 ms |
| Characters page, Rótulo (2,511 buttons) | one long task of 71 ms at 4×; search re-render ≈ 51 ms |
| Memory, 1,800 frames of slider dragging | JS heap 2.52 MB → 2.62 MB after GC (flat) |
| Bundle | **97.6 KB** JS + 5.8 KB CSS gzip (budget 200 KB). Fonts separately: 24 KB UI + one 38–97 KB text subset per family page; full sets 68–260 KB on the characters pages only; 1.5 MB for all 16 files on disk |
| Accessibility (axe-core, WCAG 2.1 AA + best practice, all 40 routes at 375 and 1366) | 0 violations after fixes (glyph labels, heading order, scrollable table, tag contrast in a pressed button) |
| Keyboard | Tester: type → Esc lands on Size → arrows step 1px; glyph grid: one tab stop, arrows move, Enter opens, Esc closes and returns focus |
| JavaScript disabled | Specimens show their typeface and all information (fonts are CSS); menu degrades to visible links |
| URL round-trip | Face, text, size, features, inversion and comparison restored from the link |
| Glyph search | Pasting “ŋ” lists the families that contain it |
| Secrets in bundle | `grep` for keys and env names in `dist/`: none |

## Not done, or not verifiable from here — honestly

- **A real slow phone.** All frame numbers come from CPU throttling, which slows
  the main thread but not rasterisation; a cheap Android phone is the real test.
- **Lighthouse on the deployed site** (Accessibility 100, INP < 100 ms while
  dragging): axe-core is clean, but run Lighthouse on the live URL.
- **300% zoom**: layouts are fluid and use rem; check by hand.
- **Share cards in a real chat app** (WhatsApp/Slack/iMessage) and the Rich
  Results Test for JSON-LD: need the live URL. JSON-LD is valid JSON with the
  required fields on all 90 blocks.
- **The specimen surface comparison** in DESIGN.md 2.5 was judged on screenshots;
  look again on your own screens.
- **The four final tests** need people: hand a designer a phone and say nothing;
  ask someone to choose between Tramo and Glosa for a long article; time the
  licence test (expected path: Licensing → Web → type 200000 → **€360** for
  Tramo, three interactions); five people, ten seconds. Write the results here,
  including what you did not fix.
- Stretch goals done: **2** (own font parser). Not done: the others; drawing
  real letters of your own (10) is the best one left.

## The review, answered

1. **What axes do your fonts have, and how did you find out?** Weight on all
   five; width on Cruce (75–100, only narrows); optical size on Pauta (9–40).
   Tramo and Rótulo default to Thin. Found by reading the `fvar` and `name`
   tables with our own parser (`scripts/fonts/sfnt.mjs`) from the files we serve.
2. **font-weight or font-variation-settings?** `font-weight` (and `font-stretch`,
   `font-optical-sizing: auto`) everywhere text just has a weight: it inherits,
   composes and animates. `font-variation-settings` only on leaf specimen
   elements where every axis is set at once from custom properties, because it
   overrides everything and does not merge.
3. **What did the variable file save?** Tramo roman + italic: 95 KB variable vs
   212 KB for four static weights × two styles — 45%, with every weight included.
4. **Why is layout shift zero when fonts arrive?** Each face has a fallback
   `@font-face` on a local font with `size-adjust` and ascent/descent/line-gap
   overrides computed from the real font's metrics, so the fallback occupies the
   same space; plus nothing (status labels, loading text) is inserted into the
   flow while fonts load.
5. **Why isn't the size slider linear?** Equal travel should be an equal ratio.
   Linear 8–300 gives the 8–24px range ~5% of the travel and spends most of it
   where a 3px step is invisible; logarithmic gives 8–24px about 30%.
6. **How do the axis sliders know which axes exist?** They are generated from
   `src/data/fonts/<slug>.json`, written at build time from the font's `fvar`
   table, with names from its `name` table and named instances for snapping.
7. **How do you show what tabular figures do?** Two columns of the same numbers,
   without and with `tnum`, so you see the decimal points line up — in the
   tester and on the features page.
8. **What happens on the main thread while dragging size?** An input event
   writes `--size` (and `--lh` when leading is automatic) on the stage and a
   number into a box. No React state, no re-render; the browser restyles and
   lays out the text. React and the URL hear about it on release. If frames
   still drop, the stage crops to one screen while dragging.
9. **Why no ambient animation near a specimen?** A letterform that is moving
   cannot be judged, and judging letterforms is the only reason to be here.
10. **Which word for the big line, and why?** Per face, for its letters:
    *Reglamento* (Tramo: slab terminals, the g, even n/m rhythm), *Ayuntamiento*
    (Cruce: a real long destination name, which is what the width axis is for),
    *Ajustes* (Pauta: the settings screen; j and s show the optical-size change),
    *Quijote* (Glosa: Q tail, j descender, ball terminals), *Horchata* (Rótulo:
    a word still painted on Valencian shopfronts; round C and O, wide H, R, A).
