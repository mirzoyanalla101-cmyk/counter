// Tester state <-> URL. Everything a designer would send a colleague: face,
// text, size, leading, tracking, alignment, measure, axes, features, inversion,
// italic and the comparison face. Packed as one compact, URL-safe string:
//
//   v1|face|compare|size|leading|tracking|align|measure|flags|axes|features|text
//
// e.g. ?s=1|tramo||64|a|-10|l|full|i|wght:650|onum.tnum|Bar Pepe  -> base64url
import { getFamily, families } from '../lib/families.js'
import { autoLeading, clamp, SIZE_MIN, SIZE_MAX, TRACK_MIN, TRACK_MAX, MEASURES } from './scale.js'
import { defaultFeatures } from './features.js'

export const DEFAULT_TEXT = 'Type your own words here — a client’s name, a headline, a line from the menu.'

export function initialState(slug = 'tramo') {
  const fam = getFamily(slug) || families[0]
  return {
    face: fam.slug,
    compare: null,
    size: 72,
    leading: null,          // null = follows size (autoLeading)
    tracking: 0,            // thousandths of an em
    align: 'left',
    measure: 'full',
    invert: false,
    italic: false,
    axes: defaultAxes(fam),
    features: defaultFeatures(fam.meta),
    text: DEFAULT_TEXT,
  }
}

export function defaultAxes(fam) {
  const out = {}
  for (const a of fam.meta.axes) out[a.tag] = a.tag === 'wght' ? clamp(400, a.min, a.max) : a.default
  return out
}

const b64 = {
  enc: (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  dec: (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))),
}
const ALIGN = { left: 'l', center: 'c', right: 'r', justify: 'j' }
const UNALIGN = Object.fromEntries(Object.entries(ALIGN).map(([k, v]) => [v, k]))

export function pack(s) {
  const flags = (s.invert ? 'i' : '') + (s.italic ? 't' : '')
  const axes = Object.entries(s.axes).map(([k, v]) => `${k}:${+v.toFixed(1)}`).join(',')
  return b64.enc(['1', s.face, s.compare || '', s.size, s.leading ?? 'a', s.tracking, ALIGN[s.align], s.measure,
    flags, axes, s.features.join('.'), s.text].join('|'))
}

/** Never throws: anything malformed falls back to the default for that field. */
export function unpack(str) {
  let parts
  try { parts = b64.dec(str).split('|') } catch { return null }
  if (parts[0] !== '1' || parts.length < 12) return null
  const [, face, compare, size, leading, tracking, align, measure, flags, axes, feats, ...text] = parts
  const fam = getFamily(face)
  if (!fam) return null
  const base = initialState(fam.slug)
  const num = (v, lo, hi, d) => (Number.isFinite(+v) && v !== '' ? clamp(+v, lo, hi) : d)
  for (const pair of axes.split(',')) {
    const [tag, v] = pair.split(':')
    const a = fam.meta.axes.find((x) => x.tag === tag)
    if (a) base.axes[tag] = num(v, a.min, a.max, base.axes[tag])
  }
  return {
    ...base,
    compare: getFamily(compare) && compare !== face ? compare : null,
    size: num(size, SIZE_MIN, SIZE_MAX, base.size),
    leading: leading === 'a' ? null : num(leading, 0.6, 3, null),
    tracking: num(tracking, TRACK_MIN, TRACK_MAX, 0),
    align: UNALIGN[align] || 'left',
    measure: MEASURES.some((m) => m.id === measure) ? measure : 'full',
    invert: flags.includes('i'),
    italic: flags.includes('t'),
    features: feats ? feats.split('.').filter((t) => t in fam.meta.features) : [],
    text: text.join('|').slice(0, 2000) || DEFAULT_TEXT,
  }
}

export const leadingFor = (s) => s.leading ?? autoLeading(s.size)

/** Axis values for another face, keeping shared axes and clamping to its ranges. */
export function axesFor(fam, axes) {
  const out = defaultAxes(fam)
  for (const a of fam.meta.axes) if (a.tag in axes) out[a.tag] = clamp(axes[a.tag], a.min, a.max)
  return out
}
