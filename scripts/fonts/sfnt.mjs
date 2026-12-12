// A small reader for the parts of an OpenType (TrueType-flavoured) file this
// site needs: name, fvar, cmap, the GSUB/GPOS feature lists and enough of the
// GSUB lookups to know which characters a feature touches. Written by hand
// against the OpenType spec instead of using opentype.js/fontkit (brief rule).
// https://learn.microsoft.com/typography/opentype/spec/

export function readFont(buf) {
  const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  const tag = (o) => String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3))
  const fixed = (o) => v.getInt32(o) / 65536
  const tables = {}
  const n = v.getUint16(4)
  for (let i = 0; i < n; i++) {
    const r = 12 + i * 16
    tables[tag(r)] = { offset: v.getUint32(r + 8), length: v.getUint32(r + 12) }
  }
  const t = (name) => tables[name]?.offset

  // name: prefer Windows/Unicode English, fall back to Mac Roman
  const names = {}
  {
    const o = t('name'), count = v.getUint16(o + 2), strings = o + v.getUint16(o + 4)
    for (let i = 0; i < count; i++) {
      const r = o + 6 + i * 12
      const [pid, , lang, id, len, off] = [0, 2, 4, 6, 8, 10].map((k) => v.getUint16(r + k))
      let s = ''
      if (pid === 3 && lang === 0x409) {
        for (let j = 0; j < len; j += 2) s += String.fromCharCode(v.getUint16(strings + off + j))
        names[id] = s
      } else if (pid === 1 && !(id in names)) {
        for (let j = 0; j < len; j++) s += String.fromCharCode(v.getUint8(strings + off + j))
        names[id] = s
      }
    }
  }

  const head = t('head'), hhea = t('hhea'), os2 = t('OS/2')
  const metrics = {
    unitsPerEm: v.getUint16(head + 18),
    ascender: v.getInt16(hhea + 4),
    descender: v.getInt16(hhea + 6),
    lineGap: v.getInt16(hhea + 8),
    xHeight: v.getUint16(os2) >= 2 ? v.getInt16(os2 + 86) : null,
    capHeight: v.getUint16(os2) >= 2 ? v.getInt16(os2 + 88) : null,
  }

  // fvar: axes and the named instances the designer drew
  const axes = [], instances = []
  if (t('fvar')) {
    const o = t('fvar')
    const axesAt = o + v.getUint16(o + 4), count = v.getUint16(o + 8), size = v.getUint16(o + 10)
    const icount = v.getUint16(o + 12), isize = v.getUint16(o + 14)
    for (let i = 0; i < count; i++) {
      const a = axesAt + i * size
      axes.push({ tag: tag(a), min: fixed(a + 4), default: fixed(a + 8), max: fixed(a + 12),
        hidden: !!(v.getUint16(a + 16) & 1), nameId: v.getUint16(a + 18) })
    }
    const instAt = axesAt + count * size
    for (let i = 0; i < icount; i++) {
      const p = instAt + i * isize, coords = {}
      axes.forEach((a, k) => { coords[a.tag] = fixed(p + 4 + k * 4) })
      instances.push({ nameId: v.getUint16(p), coords })
    }
  }

  const cmap = readCmap(v, t('cmap'))
  const gsub = t('GSUB') ? readLayout(v, t('GSUB'), tag, true) : {}
  const gpos = t('GPOS') ? readLayout(v, t('GPOS'), tag, false) : {}
  return { names, metrics, axes, instances, cmap, gsub, gpos }
}

function readCmap(v, o) {
  const map = new Map() // codepoint -> glyph id
  const count = v.getUint16(o + 2)
  let best = null
  for (let i = 0; i < count; i++) {
    const r = o + 4 + i * 8
    const pid = v.getUint16(r), eid = v.getUint16(r + 2), off = o + v.getUint32(r + 4)
    const fmt = v.getUint16(off)
    if (pid === 3 && eid === 10 && fmt === 12) best = { off, fmt }
    else if (!best && pid === 3 && eid === 1 && fmt === 4) best = { off, fmt }
  }
  const { off, fmt } = best
  if (fmt === 12) {
    const groups = v.getUint32(off + 12)
    for (let i = 0; i < groups; i++) {
      const g = off + 16 + i * 12
      const start = v.getUint32(g), end = v.getUint32(g + 4), gid = v.getUint32(g + 8)
      for (let c = start; c <= end; c++) map.set(c, gid + c - start)
    }
  } else {
    const seg = v.getUint16(off + 6) / 2
    const ends = off + 14, starts = ends + seg * 2 + 2, deltas = starts + seg * 2, ranges = deltas + seg * 2
    for (let i = 0; i < seg; i++) {
      const end = v.getUint16(ends + i * 2), start = v.getUint16(starts + i * 2)
      const delta = v.getInt16(deltas + i * 2), ro = v.getUint16(ranges + i * 2)
      for (let c = start; c <= end && c !== 0xffff; c++) {
        let gid = 0
        if (ro === 0) gid = (c + delta) & 0xffff
        else {
          const g = v.getUint16(ranges + i * 2 + ro + (c - start) * 2)
          gid = g ? (g + delta) & 0xffff : 0
        }
        if (gid) map.set(c, gid)
      }
    }
  }
  return map
}

function coverage(v, o) {
  const out = []
  const fmt = v.getUint16(o), n = v.getUint16(o + 2)
  for (let i = 0; i < n; i++) {
    if (fmt === 1) out.push(v.getUint16(o + 4 + i * 2))
    else {
      const r = o + 4 + i * 6
      for (let g = v.getUint16(r); g <= v.getUint16(r + 2); g++) out.push(g)
    }
  }
  return out
}

// Returns { tag: Set(glyph ids the feature's simple lookups apply to) }.
// For GPOS, and for GSUB contextual lookups, only presence is recorded.
function readLayout(v, o, tag, isGsub) {
  const fl = o + v.getUint16(o + 6), ll = o + v.getUint16(o + 8)
  const out = {}
  const lookupGlyphs = (index) => {
    const lo = ll + v.getUint16(ll + 2 + index * 2)
    let type = v.getUint16(lo)
    const glyphs = []
    for (let s = 0; s < v.getUint16(lo + 4); s++) {
      let st = lo + v.getUint16(lo + 6 + s * 2), ty = type
      if (isGsub && ty === 7) { ty = v.getUint16(st + 2); st = st + v.getUint32(st + 4) }
      if (isGsub && [1, 2, 3, 4].includes(ty)) glyphs.push(...coverage(v, st + v.getUint16(st + 2)))
    }
    return glyphs
  }
  for (let i = 0; i < v.getUint16(fl); i++) {
    const r = fl + 2 + i * 6, t = tag(r), f = fl + v.getUint16(r + 4)
    out[t] = out[t] || new Set()
    for (let k = 0; k < v.getUint16(f + 2); k++) lookupGlyphs(v.getUint16(f + 4 + k * 2)).forEach((g) => out[t].add(g))
  }
  return out
}
