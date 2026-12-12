// The four shorter journal pieces. Numbers quoted here are measured
// (TYPE.md), not invented.
export const width = {
  slug: 'a-width-axis-on-a-real-sign',
  title: 'A width axis on a real sign',
  dek: 'Sign panels have a fixed width and place names do not. What we learned fitting “Ayuntamiento” into 900 millimetres.',
  author: 'Inés Calatayud',
  date: '2026-08-21',
  body: `Signmakers have always had the same problem: the panel is a fixed size and the destination names are not. “Sol” fits anywhere. “Estación del Norte” does not.

The usual fix is to squash the type horizontally in the layout software. It works, in the sense that the words fit, but it thins the vertical strokes while leaving the horizontal ones alone, and at a distance a squashed word reads as a different, weaker typeface sitting next to its neighbours.

A width axis does the job properly. Cruce's narrow end was drawn as a condensed face, with its own proportions and stroke weights, and the variable font interpolates between that drawing and the normal width. Narrowing a word on the width axis keeps the stems the weight they should be.

On our test panel, a 900 mm sign with a 75 mm cap height, “Ayuntamiento” fitted at a width of 82. The same word squashed in software to the same length lost about a fifth of its stem weight. From six metres you could see the difference; from twelve, only the axis version was still easy to read.

Our rule now: pick the widest setting that fits the longest name in the set, then use that width for every name on the system, so the signs agree with each other.`,
}

export const savings = {
  slug: 'what-a-variable-font-actually-saves',
  title: 'What a variable font actually saves',
  dek: 'We measured one family both ways instead of repeating the claim. The answer was more than half.',
  author: 'Marc Vidal',
  date: '2026-07-09',
  body: `The usual argument for variable fonts is file size: one file instead of many. We wanted a number, so we measured Tramo both ways, through the same pipeline, with the same character set and the same compression.

## The comparison

A typical site ships four weights in roman and italic: regular, medium, bold and black. As static fonts, subset to Latin and compressed as WOFF2, those eight files came to 212 KB together, between 26 and 27 KB each.

The variable version is two files, one roman and one italic, each containing every weight from 100 to 900. Together they came to 95 KB.

So the variable version is 45 per cent of the static set, and it contains not four weights per style but every weight in between. Each variable file is bigger than one static file, about 48 KB against 27, which means that if you only ever need one weight a static file is still smaller. The saving starts at the second weight.

## Why it matters here

On a type foundry's site the fonts are the content, and a specimen page can easily load more font data than everything else on the page put together. One file per style is also one request per style, and on a slow mobile connection the number of requests matters as much as the bytes.

The other saving is harder to measure: a designer can use 450 or 620 if that is what the job needs, without anyone shipping another file.`,
}

export const figures = {
  slug: 'tabular-figures-and-a-timetable',
  title: 'Tabular figures, and the timetable that taught us',
  dek: 'Why every Counter text face has two sets of figures, and how to tell which you need.',
  author: 'Noor Haddad',
  date: '2026-05-30',
  body: `Most typefaces have figures of different widths. A 1 is narrow and an 0 is wide, which looks right in a sentence: “in 1911 and 2010” sits evenly on the line.

In a column it is a disaster. Put 1,111.11 above 8,808.40 and the decimal points do not line up, because the ones took less room than the eights. Anyone checking a column of prices or departure times reads the misalignment as a mistake.

Tabular figures fix this: every figure has the same width, so columns line up whatever the digits. It is an OpenType feature, called tnum, and in CSS it is one property: font-variant-numeric: tabular-nums.

We learned how much it matters from a bus timetable proof where the minutes column wandered by half a figure on every line. Nobody could say what was wrong; they just said it looked untidy. Switching on tnum fixed it in one line of code.

The tester on this site shows both versions side by side, as two columns of numbers, because the difference is invisible until you see it in a column.`,
}

export const placeholders = {
  slug: 'on-placeholders',
  title: 'On placeholders',
  dek: 'This site shows typefaces Counter did not make. Here is why, and whose they are.',
  author: 'Counter',
  date: '2026-11-12',
  body: `Counter is fictional. The foundry, its three designers and its five family names were invented for a portfolio project about building a type foundry's website. A real foundry's site is a demonstration of real typefaces, and we do not have any.

So every family on this site is shown with an open-licence typeface by a real designer, as a placeholder: Tramo is shown in Bitter by Sol Matas; Cruce in Open Sans by Steve Matteson; Pauta in DM Sans by Colophon Foundry, after Poppins by Jonny Pinhorn; Glosa in Gelasio by Eben Sorkin; and Rótulo in Montserrat by Julieta Ulanovsky. Each is used under the SIL Open Font License, which allows self-hosting and modification, provided the licence travels with the files. It does: every font folder on this site contains its OFL.txt.

The credit appears on every page of every family, and in the footer of every page of the site. It would cost nothing to leave it out, and that is exactly why it matters. Presenting someone else's typeface as your own is the one thing a type designer will never forgive, and they would be right.

The trial fonts are handled the same way. A real foundry sends trials; we explain what would be sent, and send nothing, because handing out other people's font files under our name would be redistribution dressed up as a product.`,
}
