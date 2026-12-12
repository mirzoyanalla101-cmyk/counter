import { Meta } from '../lib/head.jsx'
import { organisation } from '../lib/schema.js'
import PageHead from '../components/PageHead.jsx'
import Render from '../content/render.jsx'

const TEXT = `A Counter family takes between eighteen months and three years. Most of that time is spent on the small sizes, which is the part nobody sees.

## 1. The brief, in sizes

Every family starts with a list of the sizes and situations it has to survive: the smallest size it will be read at, the worst screen or paper, the reading distance, the languages. Pauta's list began “9px label on a five-year-old Android phone”. Cruce's began “75 mm cap height, read from twelve metres, in rain”.

## 2. Drawing at the small end

The first letters are drawn and immediately tested at the smallest size on the list. We fix what breaks there: counters that close up, joins that disappear, figures that can be confused. Only then do we look at the letters large.

## 3. The masters

A variable font is built from masters: complete drawings of the typeface at the ends of each axis. Tramo has two masters, Thin and Black. Cruce has four: thin and bold, at normal and condensed widths. Pauta has four too, with the second axis for optical size. Every master must have the same points in the same order, or the interpolation fails; most of the engineering is keeping that true.

## 4. Proofing

Proofs are paragraphs, not alphabets, read at the waterfall sizes on three screens and on paper, then inverted. Someone who has not seen the face reads aloud; where they slow down, we look.

## 5. Features and languages

Figures, small capitals, fractions and stylistic sets come next, then the diacritics for the languages on the brief. Noor checks every accent in running text, because an accent that looks right alone can collide with the line above.

## 6. Release

A release is a variable font per style, a web subset, a specimen and a licence. Fonts are published with a version in the address and never changed in place: a new version gets a new address.`

export default function Process() {
  return (
    <>
      <Meta title="Process" description="How a Counter typeface is made: from a brief in sizes to masters, proofs and release." path="/process" jsonLd={[organisation()]} />
      <div className="wrap">
        <PageHead title="Process">How a family goes from a list of sizes to a released font.</PageHead>
        <div className="prose"><Render text={TEXT} /></div>
      </div>
    </>
  )
}
