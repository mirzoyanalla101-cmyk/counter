// Search across families, journal pieces and glyphs. Paste a character and it
// tells you which families have it - read from the font files' cmaps at
// build time (public/data/coverage.json, 6 KB, fetched only here).
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Meta } from '../lib/head.jsx'
import PageHead from '../components/PageHead.jsx'
import { families, familyPath } from '../lib/families.js'
import { pieces } from '../content/journal/index.js'
import { loadFull } from '../lib/fonts.js'

function charQuery(q) {
  const t = q.trim()
  if ([...t].length === 1) return t.codePointAt(0)
  const u = t.match(/^(?:u\+|0x)([0-9a-f]{2,6})$/i)
  return u ? parseInt(u[1], 16) : null
}
const has = (ranges, cp) => ranges.some(([a, b]) => cp >= a && cp <= b)

function GlyphHits({ cp }) {
  const [cov, setCov] = useState(null)
  useEffect(() => { fetch('/data/coverage.json').then((r) => r.json()).then(setCov).catch(() => setCov({})) }, [])
  const hits = cov ? families.filter((f) => cov[f.slug] && has(cov[f.slug], cp)) : []
  useEffect(() => { hits.forEach((f) => loadFull(f)) }, [cov])
  const ch = String.fromCodePoint(cp)
  const hex = `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`
  return (
    <section className="section" aria-labelledby="sg">
      <h2 id="sg">“{ch}” {hex}</h2>
      {!cov ? <p className="muted">Checking the fonts…</p> : hits.length ? (
        <>
          <p>{hits.length} of {families.length} families contain this character.</p>
          <ul className="glyph-hits">
            {hits.map((f) => (
              <li key={f.slug}>
                <Link to={`${familyPath(f, 'characters')}?q=${encodeURIComponent(ch)}`}>
                  <span className="gh-char" style={{ fontFamily: `"${f.name} Full", ${f.css}` }}>{ch}</span>
                  <span>{f.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : <p className="notice">None of our families has “{ch}”. If you need it, <Link to="/custom">we can add it</Link>.</p>}
    </section>
  )
}

export default function Search() {
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  useEffect(() => setQ(params.get('q') || ''), [])
  const cp = charQuery(q)
  const n = q.trim().toLowerCase()
  const famHits = useMemo(() => (n.length > 1 ? families.filter((f) =>
    [f.name, f.for, f.line, f.problem, f.source.font].join(' ').toLowerCase().includes(n)) : []), [n])
  const jHits = useMemo(() => (n.length > 1 ? pieces.filter((p) =>
    [p.title, p.dek, p.body].join(' ').toLowerCase().includes(n)) : []), [n])

  return (
    <>
      <Meta title="Search" description="Search Counter's typefaces, journal and characters. Paste a character to see which families contain it." path="/search" />
      <div className="wrap">
        <PageHead title="Search">Families, journal pieces, or a single character: paste “ŋ” or type “U+20AC” to see which faces have it.</PageHead>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="read">
          <label htmlFor="sq">Search</label>
          <input id="sq" type="search" value={q} autoComplete="off" onChange={(e) => { setQ(e.target.value); setParams(e.target.value ? { q: e.target.value } : {}, { replace: true }) }} />
        </form>
        <div aria-live="polite">
          {cp != null && <GlyphHits key={cp} cp={cp} />}
          {famHits.length > 0 && (
            <section className="section"><h2>Typefaces</h2>
              <ul className="plain-list">{famHits.map((f) => <li key={f.slug}><Link to={familyPath(f)}>{f.name}</Link> <span className="muted">— {f.for}</span></li>)}</ul>
            </section>
          )}
          {jHits.length > 0 && (
            <section className="section"><h2>Journal</h2>
              <ul className="plain-list">{jHits.map((p) => <li key={p.slug}><Link to={`/journal/${p.slug}`}>{p.title}</Link></li>)}</ul>
            </section>
          )}
          {n.length > 1 && cp == null && !famHits.length && !jHits.length && <p className="notice section">Nothing matches “{q}”.</p>}
        </div>
      </div>
    </>
  )
}
