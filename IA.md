# IA.md — information architecture

## 1.1 The three visitors, ranked

1. **The designer with a job to do.** Has a client, a brief and a deadline; needs
   to know *today* whether the face works at 8pt, has tabular figures, sets
   their client's name well. Ranked first because they are the one who buys, and
   because every page that serves them also serves the other two: a specimen
   that answers a professional's question is also the best thing a browser can
   remember.
2. **The licence buyer.** Licenses fonts for a company; is not a designer; needs
   to understand the terms and the price without a phone call. Ranked second:
   they hold the money and the job-to-do designer sends them the link. Their
   whole need is one page and one calculator.
3. **The designer browsing.** May buy nothing today and remember us in a year.
   Ranked third because they need nothing the first two do not already get —
   good specimens, a tester, a journal worth reading — and designing *for*
   browsing (ambient animation, mood) actively damages the first visitor's tool.

## 1.2 Page inventory

| URL | Job | Primary action |
|---|---|---|
| `/` | Say what Counter is; let you type in a face in the first screen; route to the five families | Type in the live line / open a family |
| `/typefaces` | Choose a family by purpose | Open a specimen |
| `/typefaces/:slug` | **The specimen** (see 1.3) | Try it / work out your price |
| `/typefaces/:slug/characters` | Every glyph; does it have the character I need? | Search, copy, inspect metrics |
| `/typefaces/:slug/features` | What the OpenType features do, before and after | Toggle a feature |
| `/typefaces/:slug/in-use` | The face at work in four realistic settings | — (judge) |
| `/typefaces/:slug/licensing` | Price for *this* family | Calculator → enquiry |
| `/tester` | All faces, every control, comparison, shareable | Type, adjust, copy link |
| `/about` | Who, where, why | — |
| `/process` | How a family is made | — |
| `/custom` | Commissioned work | Enquire |
| `/licensing` | The model, the calculator, the full price list | Calculator → enquiry |
| `/journal`, `/journal/:slug` | Five pieces of writing about type | Read; subscribe |
| `/trials` | How to get a test font (honestly: we send nothing) | Request form |
| `/contact` | Write to us | Send |
| `/legal`, `/privacy` | Credits and licences; what is stored | — |
| `/search` | Families, journal, **and glyphs** (paste a character) | Find |
| `404` | Recover | Back to families / search |

Uncut that was 5 × 5 + 15 = 40 pages.

### The cuts

Does every family need five pages? No.

- **Glosa and Rótulo get three pages** (specimen, characters, licensing).
  - *Features*: Glosa's features are the standard text set (figures, fractions,
    sups); Rótulo's only interesting one is small caps. Both are shown fully
    in the tester and in each specimen's "Try it" block. A page with three
    thin demos is worse than none.
  - *In use*: a display face's "in use" is its poster, which the specimen's big
    word already is; Glosa's is a book page, which its paragraphs at 10/12/16
    already are. Two mock-ups would be filler.
- Tramo, Cruce and Pauta keep all five: they have the features that convince a
  professional (Tramo: small caps, oldstyle and tabular figures, slashed zero;
  Cruce: four stylistic sets; Pauta: eight), and they are the faces whose job
  (screen text, signs, interfaces) is worth mocking up.
- A page a family does not have returns the 404 template, not an empty page.

Final count: 3×5 + 2×3 = 21 family pages + 18 others = **39 routes + 404**.

## 1.3 The specimen page, in order — phone first

A designer lands here from a search result. First screenful on a 375px phone:

1. **Name and purpose** ("Cruce — Signage and wayfinding") and one precise line.
2. **The face itself, large, in a real word** chosen for its letters
   (*Ayuntamiento*, *Reglamento*, *Quijote* — reasons in families.json and on
   the page). Sized to the width of the phone from the word's measured widest
   state, so on a phone it is as large as the screen allows, not shrunk desktop.
3. **The credit line** — placeholder, real designer, licence. It costs one
   line and it is the rule.

Then, in this order:

4. **Waterfall**, 96 → 8px, steps bunched at the small end. On a phone each line
   is clipped, not wrapped: a waterfall is about where the face breaks, and a
   wrapped 96px line tells you nothing.
5. **Paragraphs at 10, 12, 16px** — stacked on a phone, side by side on desktop.
   This is where most type lives and most specimens never go.
6. **Try it** — an editable line with size and every axis (the embedded tester).
7. **Characters** at a glance, linking to the full set.
8. **Pairing** — this face with one other, in a real layout.
9. **Price**: from €X, the three tiers, link to the calculator.

*Why this order:* the first visitor's questions, in the order they ask them —
what is it, what does it look like, does it hold up small, does it hold up in
text, can I bend it to my job, does it have my characters, what goes with it,
what does it cost. Price is last because it is only interesting once the face
has passed; but it is on the page, not behind a click.

*The phone problem:* you cannot show a 200pt line and a paragraph at once on
375px. So the phone does not try: each block gets the full width in turn, the
big word is sized to fit exactly, paragraphs stack, and the desktop is the
generous version of the same sequence, not a different page.

## 1.4 Tester: one page, or embedded in every specimen?

**Both, with different jobs.**

- Each specimen embeds a *small* tester (one editable line, size, this face's
  axes). Most visitors decide on the specimen; sending them away to test is a
  leak in the funnel.
- `/tester` is the full tool: all five faces, leading, tracking, alignment,
  measure, named instances, every OpenType feature with demonstrations,
  inversion, italic, comparison, and a URL that carries the whole setting. The
  mini tester's "Open in the full tester" carries its setting across.

*Consequences:* routing — `/tester` reads `?s=` (packed state) or `?face=`
after hydration, so the prerendered page stays the default. Font loading — the
tester loads only the selected face (and the comparison face) on demand; a
specimen loads only its own face plus its pairing face lower down.

## 1.5 URLs

`/typefaces/cruce`, `/typefaces/cruce/characters`: short, lowercase, no ids, no
accents (Rótulo → `rotulo`). A renamed family keeps its old URLs as permanent
redirects (Albor → Rótulo in vercel.json). Tester settings live in `?s=`, so a
link pasted in a chat reproduces the exact setting.

## 1.6 Licensing

Real foundry pages multiply licence types × metrics × terms until nobody can
work out a price. Counter's model:

- **Three uses**: desktop, web, app. Everything else (broadcast, trademarked
  logos, beyond the last tier) is "ask us", with a promised reply time.
- **One number per use**: people who install it; monthly visitors (from your own
  analytics — not page views, which nobody knows offhand); number of apps.
- **Perpetual**, one payment, updates included. No annual renewal.
- **Price = family base price × tier multiplier.** The full table is on the page.

The calculator shows a figure *and* a plain sentence of what it permits.
Licence test: "one face on a website with 200,000 monthly visitors" → choose
Web, type 200000 → **€360 for Tramo**, with the sentence. Three interactions.

## 1.7 Ten-second prediction

*"A type foundry — they sell fonts for small text, signs and apps, and I can type
my own words in them."* Risk: "fonts for small text" may read as "small
foundry". Check in the ten-second test (README).
