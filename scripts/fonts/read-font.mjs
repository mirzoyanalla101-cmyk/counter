// Reads the fonts the site actually serves and writes what the interface needs
// to know about them, so nothing about axes or features is hard-coded.
//
//   node scripts/fonts/read-font.mjs      (after build.py)
//
// src/data/fonts/<slug>.json      axes, named instances, features (+ the characters
//                                 each feature changes), vertical metrics. Bundled.
// public/data/glyphs/<slug>.json  every code point in the full file, plus the
//                                 characters with stylistic alternates. Fetched lazily.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { readFont } from './sfnt.mjs'

const root = new URL('../../', import.meta.url)
const families = JSON.parse(readFileSync(new URL('src/data/families.json', root)))
const REGISTERED = { wght: 'Weight', wdth: 'Width', opsz: 'Optical size', slnt: 'Slant', ital: 'Italic' }
const SKIP = new Set(['aalt', 'ccmp', 'locl', 'mark', 'mkmk', 'rvrn', 'calt', 'kern', 'numr', 'dnom'])

mkdirSync(new URL('src/data/fonts/', root), { recursive: true })
mkdirSync(new URL('public/data/glyphs/', root), { recursive: true })

const reverse = (cmap) => {
  const m = new Map()
  for (const [cp, gid] of cmap) if (!m.has(gid)) m.set(gid, cp)
  return m
}
const charsFor = (set, rev) => [...set].map((g) => rev.get(g)).filter((c) => c !== undefined).sort((a, b) => a - b)

for (const fam of families) {
  const text = readFont(readFileSync(new URL(`scripts/fonts/out/${fam.slug}-text.ttf`, root)))
  const full = readFont(readFileSync(new URL(`scripts/fonts/out/${fam.slug}-full.ttf`, root)))
  const rev = reverse(text.cmap)

  const axes = text.axes.filter((a) => !a.hidden).map((a) => ({
    tag: a.tag,
    name: text.names[a.nameId] || REGISTERED[a.tag] || a.tag,
    min: a.min, default: a.default, max: a.max,
    registered: a.tag in REGISTERED,
  }))
  const instances = text.instances.map((i) => ({ name: text.names[i.nameId], coords: i.coords }))
  const features = {}
  for (const [tag, glyphs] of Object.entries(text.gsub)) {
    if (SKIP.has(tag)) continue
    features[tag] = charsFor(glyphs, rev)
  }
  for (const tag of Object.keys(text.gpos)) if (!SKIP.has(tag) && !(tag in features)) features[tag] = []

  const meta = {
    slug: fam.slug,
    fileFamily: text.names[16] || text.names[1],
    designerInFile: text.names[9] || null,
    licenceInFile: text.names[13] || null,
    copyrightInFile: text.names[0] || null,
    metrics: text.metrics,
    axes, instances,
    features: Object.fromEntries(Object.entries(features).sort()),
    textGlyphCount: text.cmap.size,
  }
  writeFileSync(new URL(`src/data/fonts/${fam.slug}.json`, root), JSON.stringify(meta, null, 1))

  const frev = reverse(full.cmap)
  const alternates = {}
  for (const [tag, glyphs] of Object.entries(full.gsub)) {
    if (/^(salt|ss\d\d|cv\d\d|smcp|c2sc|onum|swsh)$/.test(tag)) alternates[tag] = charsFor(glyphs, frev)
  }
  const glyphs = { slug: fam.slug, codepoints: [...full.cmap.keys()].sort((a, b) => a - b), alternates }
  writeFileSync(new URL(`public/data/glyphs/${fam.slug}.json`, root), JSON.stringify(glyphs))
  console.log(fam.slug, axes.map((a) => `${a.tag} ${a.min}-${a.max} (${a.default})`).join(', '),
    '| features:', Object.keys(features).join(' '), '| glyphs:', glyphs.codepoints.length)
}
