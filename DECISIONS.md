# DECISIONS.md

Short records: what was decided, why, and what it costs.

## Caching (3.6)

Fonts are the most cacheable thing on the site: published once, never edited,
and large. So:

- **Fonts** live under a version folder, `/fonts/v1/…`, and are served with
  `Cache-Control: public, max-age=31536000, immutable` (vercel.json). A browser
  that has Tramo never asks for it again — not even a revalidation request.
- `immutable` is only safe because **the URL changes when the file does**. The
  rule: any change to a font's glyphs, axes, features or subset means bumping
  `v1` → `v2` in `build.py` and `css.mjs`. (Re-running the encoder on the same
  font produces a few hundred bytes of different-but-equivalent output; that is
  not a reason to bump, and not a reason to redeploy fonts either.)
- **Vite assets** (`/assets/*`) are content-hashed by the build → immutable too.
- **Share cards** a day; **glyph data** an hour with stale-while-revalidate;
  **HTML** the Vercel default (revalidated), because pages do change.
- Fonts also get `Access-Control-Allow-Origin: *`: font requests are CORS
  requests, and the preload uses `crossorigin`; without both, the preloaded
  file is fetched a second time.

## Prerendering instead of a framework

Every route is rendered to static HTML at build time with
`react-dom/server` (`scripts/prerender.mjs`), then hydrated. Crawlers and chat
link previews see real text and per-page metadata; specimens work with
JavaScript off. One Vite app, no Next.js, as the brief requires. The cost:
anything that depends on the URL query (`/tester?s=…`, `?face=`) is read
*after* hydration, so the first paint of a shared tester link shows the
default for a moment before the shared setting is applied.

## No font library, own binary parser

The brief forbids opentype.js/fontkit and browsers have no API that lists a
font's axes or features. So axes, instances, features and glyph coverage are
read at build time by `scripts/fonts/sfnt.mjs`, ~180 lines against the
OpenType spec (stretch goal 2, done because the core needed it). Python's
fontTools is used only as a build tool for subsetting/WOFF2 (the brief's
"subset it with a tool") and for Unicode names, which Node lacks.

## Tester: CSS variables in the hot path

Sliders write CSS custom properties on the stage and update their number box
directly; no React state changes while dragging, so nothing re-renders. React
hears about a change on release (native `change` event — React's `onChange`
on a range fires on every input, which is exactly what must not happen).
Measured: 60fps on both size and weight drags at display size with 4× CPU
slowdown (TYPE.md / README). If frames still drop on a real device (three
frames over 25ms in a row), the stage crops to one screen while dragging and
says so.

## Characters page: no virtualisation

Measured first: Rótulo, the largest set, renders 2,511 buttons (glyphs plus
alternates) in **one 71ms long task** at 4× CPU slowdown, and a search
re-renders in about 51ms. That is below the point where virtualisation pays
for what it breaks — find-in-page, the roving-focus keyboard model, and
screen-reader browsing of the grid. Instead each category section has
`content-visibility: auto`, so the browser skips layout and paint for groups
off screen while every glyph stays in the DOM.

## Tester on the specimen *and* a tester page

See IA.md 1.4. The mini tester is the same components with fewer controls.

## Licence model

See IA.md 1.6. Visitors, not page views, because it is the number people
actually know.

## API

Two endpoints (`/api/enquiry`, `/api/newsletter`) plus a job
(`/api/jobs/flush`), plain Vercel functions, no dependencies. Validated,
honeypot, rate-limited per IP in memory (a speed bump per instance, not a
wall), minimum data stored. Messages go to an **outbox** and are sent by the
job, so a slow mail provider never slows a form. Storage is Neon over its HTTP
SQL endpoint when `DATABASE_URL` is set, otherwise an in-memory queue (lost on
a cold start — fine for a demo, stated in the README). The site works with the
API down: forms fall back to a `mailto:` link.

## Things deliberately not done

- No italic in the specimen template (only in the tester), to keep each page
  at one specimen file.
- No kerning-pair viewer, PDF export or glyph outline rendering (stretch goals
  3–5).
- No letters drawn "by Counter". Drawing real letters is the most interesting
  stretch goal and was left for a person to do, honestly labelled; a generated
  imitation would defeat the point.
