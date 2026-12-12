export default {
  slug: 'why-we-start-at-nine-pixels',
  title: 'Why we start at nine pixels',
  dek: 'Most typefaces are drawn large and tested small. We do it the other way round, and it changes almost every decision.',
  author: 'Marc Vidal',
  date: '2026-10-02',
  body: `Every typeface has a size at which it was really designed. Not the size printed in the specimen, and not the size the designer had on the screen most of the time, but the size at which every decision was checked and found to be right. Above that size the face is usually fine; things get bigger, the errors get bigger with them, but the proportions hold. Below it, things start to fail one at a time, and the order in which they fail tells you what the designer was thinking about.

For most faces that size is somewhere around 24 to 40 pixels. It is the size at which a letter fills a comfortable part of the drawing window while still letting you see the word around it. It is also, we noticed when we started counting, a size at which almost nobody reads anything.

## Where type actually lives

When Inés and I set up Counter we spent a week collecting the type we read on an ordinary day and measuring it. Not the headlines, which are the parts people remember, but everything. The time on a phone's lock screen. The labels under the icons. The platform number on a departure board seen from the entrance of the station. The ingredients on a jar. Footnotes. The fine print on a train ticket, which in Spain is still printed on thermal paper and fades within the month.

The headline sizes were the ones we expected. What surprised us was how much of the rest was below fourteen pixels, or the equivalent in print, and how much of it was read in a hurry. The median size of the type we read that week, weighted by how often we read it, was a little under thirteen pixels. A good share of it was below ten.

That is the small end, and it is where the foundry got its name. A counter is the enclosed or partly enclosed space inside a letter: the hole in the o, the eye of the e, the two bowls of a g. At display sizes counters are a matter of style. At nine pixels they are a matter of survival. If the eye of the e closes up, the e becomes a c with a smudge in it, and a word full of smudges is slow to read.

## Drawing upside down

So we decided to draw from the bottom. Every Counter family starts as a set of letters checked at nine pixels on the cheapest screens we can find: a five-year-old Android phone, a supermarket laptop, the panel in a lift. Only when the small sizes work do we look at the large ones, and when a decision is good for nine pixels and bad for ninety, nine pixels usually wins.

In practice that means a list of habits that look odd from the outside.

We open counters further than looks elegant at large sizes, because a counter that looks generous at 72 pixels is the one that stays open at nine. We keep the joins between strokes thick, where a large-size design would let them thin out into a nice notch, because rendering at small sizes eats thin joins first. We set the default spacing looser than a display designer would, and then tighten it for the large sizes, rather than the other way round.

We are wary of contrast between thick and thin strokes. At large sizes contrast gives a face its liveliness. At small sizes the thin strokes become one pixel or less, the rendering engine has to decide what to do with them, and different engines decide differently. A face with modest contrast looks roughly the same on every screen. A face with high contrast looks like four different faces depending on who is holding the phone.

And we test figures separately, and early, because the small end is full of numbers. Prices, times, platform numbers, dosages, dates. A 3 that can be mistaken for an 8 at ten pixels is not a stylistic issue on a medicine label.

## What variable fonts changed

Ten years ago this approach had a price. A face tuned for nine pixels looked a little clumsy at sixty, and if you wanted it to look good at both you had to draw it twice and ship it twice, as separate fonts with separate names, and trust whoever was setting the type to switch between them at the right moment. Most never did. Optical sizes were a feature of expensive print families and almost nobody used them on screen.

Variable fonts removed that price. A variable font is a single file that contains the outlines of a typeface at the ends of one or more ranges, called axes, and lets the software interpolate any point in between. Weight is the axis everyone knows: a single file that goes from thin to black, every step in between included. But the format allows any axis a designer can define, and one of the registered ones is optical size.

Pauta, our interface face, has an optical-size axis that runs from 9 to 40. At 9 the letters are wider, the spacing looser, the strokes sturdier and the details simpler. At 40 the same letters are tighter and finer, with more contrast. Browsers that support it pick the right point on the axis automatically from the font size, which means the person setting the type no longer has to remember to switch. The small end and the large end are in the same file, and the browser does the bookkeeping.

That single fact is most of the reason Counter exists in its current form. Drawing for the small end used to mean compromising the large end. With an optical-size axis we can draw both properly and let the reader's own screen decide which they get.

## The checks we run

None of this is mysterious, and most of it is just patience. Every proof we make is printed, or shown on screen, at the sizes in the waterfall on our specimen pages: 96, 64, 40, 28, 20, 16, 14, 13, 12, 11, 10, 9 and 8 pixels. The steps get closer together at the bottom because that is where the face starts to fail, and we want to see exactly where.

We read paragraphs, not alphabets, because a letter that looks fine on its own can still break the rhythm of a word. We read the paragraph on three screens with three rendering engines, and once printed on the worst paper we can find. We look at the same paragraph inverted, white on black, because type looks lighter and thinner when it is reversed and some faces fall apart. That is why the tester on this site has an inversion switch: it is not a theme, it is a check we run.

And at the end we hand the proofs to someone who has never seen them and ask them to read something aloud. If they slow down, we look at where.

## What this site is for

We built this site the same way. The tester sets your words, not ours, at sizes from eight pixels up, because the question you are bringing is whether a face works for your job and you are the only one who knows what the job is. The specimens show paragraphs at ten and twelve pixels, which almost no foundry site does, because that is where you will use most of what you buy.

Start at nine pixels. It is a less glamorous place to begin, and it is where the reading happens.`,
}
