# DESIGN.md — the design direction

## 2.1 The foundry rejection pass

The type-foundry house style, item by item. Several are good ideas, which is
why they became defaults; keeping one needs a reason from FOUNDRY.md.

| Default | Decision | Why |
|---|---|---|
| Pure white, pure black, no third colour | **Changed.** Warm paper `--paper #F3F0E8`, warm near-black `--ink #16140F`, and exactly one colour, for interactive things only | Counter's faces are judged on ordinary screens and paper, not on a white void (2.5). The single colour is a job, not decoration (2.4). |
| One enormous letterform filling the screen, rotating or morphing | **Rejected**, replaced by one *word* that moves through one axis **once** | A lone "g" says nothing about how a face sets words. A real word, chosen for its letters, moving once and coming to rest, shows the whole family and can then be judged. |
| Alphabet marquee scrolling sideways forever | **Rejected** | A moving letter cannot be judged; ambient motion on a type site damages the product (MOTION.md 6.2). |
| The whole site in the foundry's own face at four sizes | **Rejected** (2.3) | The interface would fight every specimen. |
| A grid of identical specimen cards | **Rejected** for rows | What differs between families — purpose, axes, size of the character set — is what a row shows. Names are drawn from each face's own outlines, so the list shows five faces without downloading five fonts. |
| Lowercase everything, nav included | **Rejected**; sentence case | Lowercase nav is a mood. Counter's voice is plain. |
| Manifesto copy ("type is the voice of the written word") | **Rejected** | Counter writes like engineers: what it is for, what it solves, numbers (2.9). |
| Cursor turns into a vertical bar | **Rejected** as a site-wide gimmick; **kept where it is true**: inside the editable specimens, where the native text caret (in the accent colour) means "you can type here" | The caret is information in a text field and decoration anywhere else. |

## 2.2 The general pass

- **Hero image** — none. The first thing on the home page is a sentence and a
  line of type you can edit.
- **Centred everything** — no. Left-aligned, one reading edge.
- **Big rounded cards, drop shadows, gradients** — none. Hairlines and one
  panel tone (`--paper-2`) for controls.
- **Icon set** — none needed. Words.
- **Scroll-triggered fade-ins on every section** — no (MOTION.md).
- **Dark mode as a site setting** — no; inversion is a tester tool (2.6).
- **Testimonials, logos of clients** — none: Counter has none, and inventing them
  would be dishonest.

## 2.3 The central tension: the site's type against the product

**Decision: the interface is set in something deliberately neutral, and the
specimens are the only voice.**

- The interface (nav, labels, controls, buttons, headings of the interface) is
  set in **Counter UI**: a 25 KB subset of Roboto (Christian Robertson, OFL),
  pinned to regular width, weights 400–650. Neutral, legible at 13px, and
  *not one of the products*, so it never competes with or flatters any family.
- **One exception, with a rule:** reading text that Counter wrote — the journal
  and the process page — is set in **Tramo**, because Tramo is the foundry's
  face for reading on screens and the journal is exactly where that claim
  should be judged. Tramo appears nowhere else outside its own pages.
- Every family appears only on its own pages, in the tester, and as a pairing
  partner. No heading anywhere is set in "whichever face you are looking at".

Why not "one of our faces at its quietest weight"? Because on this site the
faces are placeholders by other designers. Dressing the interface in one of
them would also make one placeholder the house face of a foundry that did not
draw it.

## 2.4 Colour — where it exists

| Token | Value | Job |
|---|---|---|
| `--paper` | #F3F0E8 | The specimen surface and page background |
| `--paper-2` | #E8E3D7 | Panels: tester controls, licence table, enquiry form |
| `--ink` | #16140F | Text and every specimen |
| `--ink-2` | #5E584D | Secondary text (6.2:1 on paper) |
| `--rule` | #7F7766 | Boundaries of controls (3.9:1 on paper) |
| `--accent` | #A8321A | **Interactive only**: link underlines, focus rings, slider thumbs and tracks, pressed toggles, the caret, the licence result frame |

Strictly monochrome: **every specimen**, the waterfall, the paragraphs, the
character grid. Type is judged in black on paper; colour on a letterform changes
its apparent weight. The accent never touches a glyph you are meant to judge
(the selection tint `--select` is a pale wash, 12.5:1 with ink, so selected text
can still be read).

Inverted values (`--inv-*`) exist for the tester's inversion tool and the
in-use sign, nothing else.

## 2.5 The specimen surface

Looked at Tramo, Cruce and Rótulo at 12, 48 and 200px on three surfaces:

- **Pure white (#FFF)**: the thin weights flare at 200px; at 12px the
  contrast is harsh enough that Tramo's thin joins look thinner than they are.
  Flatters nothing, as the brief says.
- **Cool grey (#ECEEF0)**: makes the warm humanist shapes of Cruce look dead
  and Tramo's slabs look heavier; the grey reads as "disabled".
- **Warm paper (#F3F0E8)** — chosen: closest to how these faces are actually
  met (paper, uncalibrated warm screens); the black reads as ink rather than
  as a hole, and small sizes are slightly calmer without losing contrast
  (16.2:1).
- Near-black was kept for the inversion tool, where it belongs.

## 2.6 Inversion

A tool, not a theme. Type looks lighter and thinner reversed, and a designer
needs to check. So it is a toggle *in the tester*, scoped to the stage, stored
in the shareable URL, and not a site preference. The in-use sign shows a face
reversed by default because signs are.

## 2.7 Grid and measure

Three widths, set before anything else:

- `--w-read: 35rem` — reading text. Tramo at 17px/1.6 gives **about 66
  characters a line** on desktop (measured: see TYPE.md / results.json), and the
  full phone width (about 40 characters) on a 375px screen.
- `--w-wide: 72rem` — interface pages, grids, the tester.
- Full width minus gutters — the big word and the waterfall, which are sized
  to the viewport.

## 2.8 The bold element, spent once

**The big word on each specimen moves once through its face's most telling axis**
(weight for Tramo, width for Cruce, optical size for Pauta) and comes to rest.
Everything else is quiet: no other motion near a specimen, no colour on type,
no decorative layout.

## 2.9 Copy in the foundry's voice

- **One typeface, one line** (Cruce): *"A humanist sans with a width axis, so a
  long place name fits a fixed panel without being squashed by software."*
- **What the tester is for**: *"The tester sets your text in any of our faces,
  at any size, weight, width and optical size the font allows, so you can see
  whether it works before you pay for it."*
- **First line of the licensing page**: *"Choose desktop, web or app, give one
  number, and you have a price. You pay once, and it does not expire."*

## The standard

- Tokens as custom properties; no hex outside `tokens.css` — enforced by
  `tests/tokens.test.js`.
- Contrast tested in code (`tests/contrast.test.js`): 4.5:1 for every text
  pair, 3:1 for control boundaries. **The trap**: a hairline weight (Tramo 100,
  Rótulo 100) at 12px passes a contrast check — the colour is 16:1 — and is
  still unreadable, because the strokes are thinner than a pixel. Contrast is
  necessary, not sufficient. That is why the waterfall and paragraphs are set at
  Regular, why the tester starts at 400 rather than the files' default (Thin for
  Tramo and Rótulo), and why we looked at every small size on screen.
- Layout shift: see TYPE.md 3.4 for the numbers per page.
- One orchestrated motion; feedback 150–250ms; reduced motion designed
  (MOTION.md).
- Tap targets 44px (`--tap`) on every control; slider inputs are 44px tall.
