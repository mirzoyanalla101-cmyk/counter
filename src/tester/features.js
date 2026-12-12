// Braces in a demo mark the only part the feature applies to (sups, subs).
// OpenType features: what each is called, which CSS property applies it, and a
// demonstration that makes its effect visible. A feature only appears when the
// font file lists it (data/fonts/*.json, read by scripts/fonts/sfnt.mjs).
//
// High-level font-variant-* properties where CSS has one; font-feature-settings
// only for features with no high-level property (case, salt, ssXX, sinf),
// because font-feature-settings overrides everything and does not compose.

const fromChars = (chars, fallback, n = 14) =>
  chars && chars.length ? String.fromCodePoint(...chars.filter((c) => c > 32).slice(0, n)).split('').join(' ') : fallback

export const FEATURES = {
  liga: { label: 'Standard ligatures', defaultOn: true, demo: () => 'office affluent fjord', word: 'Official fine print' },
  dlig: { label: 'Discretionary ligatures', demo: () => 'The fact is strict', word: 'Strictly respected' },
  onum: { label: 'Oldstyle figures', pair: 'lnum', demo: () => 'Founded 1932, rebuilt 2019, 4,075 visits', word: 'In 1932 and again in 2019' },
  lnum: { label: 'Lining figures', pair: 'onum', demo: () => 'Founded 1932, rebuilt 2019, 4,075 visits', word: 'PLATFORM 12 · GATE 30' },
  tnum: { label: 'Tabular figures', pair: 'pnum', table: true, demo: () => '1,111.11\n8,808.40\n  714.06\n4,190.97', word: 'Totals that line up' },
  pnum: { label: 'Proportional figures', pair: 'tnum', table: true, demo: () => '1,111.11\n8,808.40\n  714.06\n4,190.97', word: 'Running text: 11 of 1,111' },
  smcp: { label: 'Small capitals', demo: () => 'Counter in Valencia', word: 'Sent by the Unesco office' },
  c2sc: { label: 'Capitals to small capitals', needs: 'smcp', demo: () => 'NASA, UNESCO and the EU', word: 'The ISO and UNESCO norms' },
  case: { label: 'Case-sensitive forms', demo: () => '(HOLA) [A–Z] ¿QUÉ? H-25 «SALIDA»', word: '(SALIDA) — ANDÉN 4' },
  frac: { label: 'Fractions', demo: () => '1/2 3/4 5/8 cup', word: 'Add 3/4 cup and 1/2 tsp' },
  zero: { label: 'Slashed zero', demo: () => '0O 2040 O0O0', word: 'Code 0O80-2040' },
  ordn: { label: 'Ordinals', demo: () => '1a 2o 3a Nº', word: 'La 2a planta, el 1o' },
  sups: { label: 'Superscript', demo: () => 'm{2} x{3} E=mc{2}', word: '24 m{2} per room' },
  subs: { label: 'Subscript', demo: () => 'H{2}O CO{2} C{6}H{12}O{6}', word: 'H{2}O and CO{2}' },
  sinf: { label: 'Scientific inferiors', demo: () => 'H{2}O CO{2} C{6}H{12}O{6}', word: 'H{2}O and CO{2}' },
  salt: { label: 'Stylistic alternates', demo: (c) => fromChars(c, 'a g y'), word: 'gallery' },
}
for (let i = 1; i <= 20; i++) {
  const tag = `ss${String(i).padStart(2, '0')}`
  FEATURES[tag] = { label: `Stylistic set ${i}`, demo: (c) => fromChars(c, 'a g y'), word: null }
}

/** Features this font actually has, in display order, with their covered chars. */
export function availableFeatures(meta) {
  return Object.keys(FEATURES)
    .filter((tag) => tag in meta.features)
    .filter((tag) => !FEATURES[tag].needs || FEATURES[tag].needs in meta.features)
    .map((tag) => ({ tag, ...FEATURES[tag], chars: meta.features[tag] }))
}

/** CSS for a set of enabled features: an object for React style, or a CSS string. */
export function featureStyle(on) {
  const has = (t) => on.includes(t)
  const lig = []
  if (!has('liga')) lig.push('no-common-ligatures')
  if (has('dlig')) lig.push('discretionary-ligatures')
  const num = []
  if (has('onum')) num.push('oldstyle-nums')
  if (has('lnum')) num.push('lining-nums')
  if (has('tnum')) num.push('tabular-nums')
  if (has('pnum')) num.push('proportional-nums')
  if (has('frac')) num.push('diagonal-fractions')
  if (has('zero')) num.push('slashed-zero')
  if (has('ordn')) num.push('ordinal')
  const ffs = ['case', 'salt', 'sinf', ...on.filter((t) => /^ss\d\d$/.test(t))].filter(has).map((t) => `"${t}" 1`)
  return {
    fontVariantLigatures: lig.length ? lig.join(' ') : 'normal',
    fontVariantNumeric: num.length ? num.join(' ') : 'normal',
    fontVariantCaps: has('c2sc') ? 'all-small-caps' : has('smcp') ? 'small-caps' : 'normal',
    fontVariantPosition: has('sups') ? 'super' : has('subs') ? 'sub' : 'normal',
    fontFeatureSettings: ffs.length ? ffs.join(', ') : 'normal',
  }
}

/** Default "on" set: features that browsers apply unasked (liga) where present. */
export const defaultFeatures = (meta) => ('liga' in meta.features ? ['liga'] : [])

/** Toggling one of a pair switches the other off. */
export function toggleFeature(on, tag) {
  const f = FEATURES[tag]
  if (on.includes(tag)) return on.filter((t) => t !== tag)
  return [...on.filter((t) => t !== f.pair), tag]
}
