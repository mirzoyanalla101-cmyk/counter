# MOTION.md

**Doctrine.** Every animation answers a question or shows a relationship. The
four kinds stay separate: the one *orchestrated* moment; *responsive* feedback
to an action; *direct manipulation* (no animation at all); and *state change*
(fonts arriving). Anything that answers nothing is cut.

## The engine — `src/lib/motion.js`

- **One requestAnimationFrame loop** with a registry: `animate(fn)` adds a task;
  a task returns `false` when done; the loop stops when the registry is empty
  (no idle rAF).
- **One passive scroll listener**, fanning out to subscribers inside the rAF
  loop. (Nothing currently needs scroll; the listener only exists while
  someone subscribes.)
- **Cached measurements** (`measure(el)`), invalidated on resize **and on
  `document.fonts` `loadingdone`** — on this site fonts are the content and
  they arrive late; a measurement taken before the face loads is wrong.

## Inventory, pruned

| Motion | Kind | Question it answers | Duration / easing |
|---|---|---|---|
| Big word moves through its axis once on specimen open | Orchestrated | "What range does this family have?" | 2.4s: rest → min (25%) → max (50%) → rest (25%), cubic in-out; starts 350ms after the font is ready |
| Feature toggle cross-fades before/after (features page) | Responsive | "Which letters does this feature change?" | 220ms opacity |
| Glyph dialog opens | Responsive | "This is that glyph, enlarged" | 220ms scale 0.96→1 + opacity |
| Button/link hover colour | Responsive | "This is interactive" | 150ms |
| Specimen text goes from dimmed to full when its font arrives | State | "The real face is here" | 220ms opacity, no movement |
| Tester sliders | Direct manipulation | — | **None.** No easing, no transition, no lag |

### Cut

Section headings fading in on scroll; a letter rotating in a corner; the
alphabet marquee; hover zoom on family rows; page transitions. A letterform
that is moving cannot be judged.

## 6.1 The orchestrated moment

Word, axis and reason per family (the word is chosen for its letters; see
families.json `bigWordWhy`):

| Family | Word | Axis |
|---|---|---|
| Tramo | Reglamento | weight 100→900 |
| Cruce | Ayuntamiento | **width** 75→100 (the axis that is the point of the face) |
| Pauta | Ajustes | **optical size** 9→40 |
| Glosa | Quijote | weight 400→700 |
| Rótulo | Horchata | weight 100→900 |

The word is sized from its **widest** state along the axis, measured from the
font at build time (art.py), so the sweep never overflows or moves the layout.
A readout ("Weight 612") updates by `textContent` each frame. "Replay" runs it
again on request.

**Cost** (TYPE.md 3.7): median 16.7ms, p95 ≤16.8ms per frame with 4× and 6×
CPU slowdown at full display size → kept at full size.

## 6.4 The tester is not animated

Values are written to CSS custom properties on `input`; there are no
transitions on any property a control changes (`.sample` has none; `.glyph`
has `transition: none`).

## 6.5 Reduced motion — a designed alternative

With `prefers-reduced-motion: reduce`, the big word is replaced by **two static
states side by side**: the same word at the axis minimum and maximum, each
captioned ("Optical size 9" / "Optical size 40"). It makes the same point
without movement, and arguably better: both ends can be compared at leisure.
Responsive transitions drop to 1ms.

## 6.6 Page transitions

None. Client-side navigation swaps the page immediately and moves focus to the
new content; nothing ever delays a specimen appearing.
