// Every glyph, grouped, searchable by character, name or code point, with a
// single tab stop for the grid (arrow keys move inside it). Sections use
// content-visibility so the browser skips laying out groups off screen - all
// glyphs stay in the DOM, which keeps search, find-in-page and the keyboard
// working (DECISIONS.md: why not virtualise).
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import GlyphDetail from '../specimen/GlyphDetail.jsx'
import Credit from '../components/Credit.jsx'
import { useFontStatus, fullFamily, fileSize } from '../lib/fonts.js'
import { kb } from '../lib/families.js'
import { FEATURES } from '../tester/features.js'

// Names people actually type, mapped to the Unicode wording.
const ALIASES = { eszett: 'sharp s', umlaut: 'diaeresis', cedille: 'cedilla', 'per mil': 'per mille', ampersand: 'ampersand', euro: 'euro sign', guillemet: 'guillemet' }

const ORDER = ['Uppercase', 'Lowercase', 'Diacritics', 'Figures', 'Punctuation', 'Symbols', 'Marks']

function matcher(q) {
  const t = q.trim()
  if (!t) return () => true
  if ([...t].length === 1) { const cp = t.codePointAt(0); return (g) => g[0] === cp }
  const u = t.match(/^(?:u\+?|0x)?([0-9a-f]{2,6})$/i)
  const n = ALIASES[t.toLowerCase()] || t.toLowerCase()
  return (g) => (u && g[0] === parseInt(u[1], 16)) || g[1].includes(n)
}

export default function Characters({ fam }) {
  const [data, setData] = useState(null)
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')
  const [open, setOpen] = useState(null)
  const [focus, setFocus] = useState(0)
  const grid = useRef(null)
  const status = useFontStatus(fam, { full: true })

  useEffect(() => {
    fetch(`/data/glyphs/${fam.slug}.json`).then((r) => r.json()).then(setData).catch(() => setData({ glyphs: [], alternates: {}, error: true }))
  }, [fam.slug])

  const groups = useMemo(() => {
    if (!data) return []
    const m = matcher(q)
    const out = ORDER.map((cat) => ({ title: cat, items: data.glyphs.filter((g) => g[2] === cat && m(g)) }))
    const byCp = new Map(data.glyphs.map((g) => [g[0], g]))
    for (const [tag, cps] of Object.entries(data.alternates)) {
      const items = cps.map((c) => byCp.get(c)).filter(Boolean).filter(m)
      out.push({ title: `${FEATURES[tag]?.label || tag} (${tag})`, tag, items })
    }
    return out.filter((g) => g.items.length)
  }, [data, q])
  const flat = groups.flatMap((g) => g.items.map((it) => ({ g: it, tag: g.tag })))
  const count = groups.reduce((n, g) => n + (g.tag ? 0 : g.items.length), 0)

  const move = (e) => {
    const keys = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity }
    let next = focus
    if (e.key in keys) next = Math.min(flat.length - 1, Math.max(0, focus + keys[e.key]))
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const btns = grid.current.querySelectorAll('.glyph')
      const cur = btns[focus].getBoundingClientRect()
      const dir = e.key === 'ArrowDown' ? 1 : -1
      let best = -1, bestD = Infinity
      for (let i = focus + dir; i >= 0 && i < btns.length; i += dir) {
        const r = btns[i].getBoundingClientRect()
        if (dir > 0 ? r.top <= cur.top + 2 : r.top >= cur.top - 2) continue
        if (best >= 0 && Math.abs(r.top - btns[best].getBoundingClientRect().top) > 2) break
        const dx = Math.abs(r.left - cur.left)
        if (dx < bestD) { bestD = dx; best = i }
      }
      if (best >= 0) next = best
    } else return
    e.preventDefault()
    setFocus(next)
    grid.current.querySelectorAll('.glyph')[next]?.focus()
  }

  let index = -1
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>{fam.name}: every character</h1>
        <p>Every character in the full font ({kb(fileSize(fam, 'full'))}): <span className="tnum">{data ? count : '…'}</span> in all.</p>
        <p className="status-line small muted" aria-live="polite">
          {status === 'loading' && 'Loading the full font…'}{status === 'failed' && 'The full font did not load; characters show in a fallback.'}
        </p>
      </div>
      <div className="glyph-search">
        <label htmlFor="gq">Find a character: paste it, or type its name or code point (e.g. “sharp s”, “eszett”, “U+00DF”)</label>
        <input id="gq" type="search" value={q} autoComplete="off"
          onChange={(e) => { setQ(e.target.value); setFocus(0); setParams(e.target.value ? { q: e.target.value } : {}, { replace: true }) }} />
      </div>
      {data && !flat.length && <p className="notice">No character in {fam.name} matches “{q}”. <a href={`/search?q=${encodeURIComponent(q)}`}>Search the other families</a>.</p>}
      <div ref={grid} className="glyph-groups" onKeyDown={move} style={{ fontFamily: fullFamily(fam) }} data-font={status}>
        {groups.map((grp) => (
          <section key={grp.title} className="glyph-group" aria-label={grp.title}>
            <h2>{grp.title} <span className="tag">{grp.items.length}</span></h2>
            <div className="glyph-grid">
              {grp.items.map((g) => {
                index++
                const i = index
                return (
                  <button key={`${grp.tag || ''}${g[0]}`} type="button" className="glyph" tabIndex={i === focus ? 0 : -1}
                    style={grp.tag ? { fontFeatureSettings: `"${grp.tag}" 1` } : undefined}
                    aria-label={`${String.fromCodePoint(g[0])}, ${g[1] || 'character'}, U+${g[0].toString(16).toUpperCase().padStart(4, '0')}`}
                    onFocus={() => setFocus(i)} onClick={() => setOpen(g)}>
                    {String.fromCodePoint(g[0])}
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
      {open && <GlyphDetail fam={fam} glyph={open} onClose={() => setOpen(null)} />}
      <noscript><p className="notice">The character browser needs JavaScript. The specimen page shows the basic set without it.</p></noscript>
      <div className="section"><Credit fam={fam} long /></div>
    </div>
  )
}
