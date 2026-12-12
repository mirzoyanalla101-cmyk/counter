// The licence calculator: kind of use + one number -> a figure and a
// plain-language summary of what it permits (brief 5.5). No payment.
import { useState } from 'react'
import { families, getFamily } from '../lib/families.js'
import { LICENCES, quote, euro, OTHER_USES } from '../lib/pricing.js'
import Enquiry from './Enquiry.jsx'

export default function Calculator({ fixed }) {
  const [slug, setSlug] = useState(fixed || families[0].slug)
  const [kind, setKind] = useState('web')
  const [n, setN] = useState(kind === 'web' ? 50000 : 1)
  const fam = getFamily(slug)
  const q = quote(fam, kind, n)
  const L = LICENCES[kind]

  return (
    <div className="calc">
      <form className="calc-form" onSubmit={(e) => e.preventDefault()} aria-label="Licence calculator">
        {!fixed && (
          <div>
            <label htmlFor="c-fam">Typeface</label>
            <select id="c-fam" value={slug} onChange={(e) => setSlug(e.target.value)}>
              {families.map((f) => <option key={f.slug} value={f.slug}>{f.name} — {f.for}</option>)}
            </select>
          </div>
        )}
        <fieldset>
          <legend>Where will you use it?</legend>
          <div className="seg">
            {Object.entries(LICENCES).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={kind === k}
                onClick={() => { setKind(k); setN(k === 'web' ? 50000 : 1) }}>{l.label}</button>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="c-n">{L.question}</label>
          <input id="c-n" type="number" inputMode="numeric" min="1" step={kind === 'web' ? 1000 : 1} value={n}
            onChange={(e) => setN(e.target.value)} />
          <p className="small muted">Tiers: {L.tiers.map((t) => t.label).join(' · ')}</p>
        </div>
      </form>
      <output className="calc-out" htmlFor="c-n" aria-live="polite">
        <span className="calc-figure tnum">{q.price != null ? euro(q.price) : 'Ask us'}</span>
        <span className="calc-what">{fam.name}, {L.label.toLowerCase()} licence{q.tier ? `, ${q.tier.label}` : ''}</span>
        <span className="calc-summary">{q.summary}</span>
      </output>
      <p className="small muted">{OTHER_USES}: ask us. Prices exclude VAT. Counter is fictional and sells nothing; the enquiry form explains what would happen next.</p>
      <Enquiry subject={`${fam.name}: ${L.label} licence${q.tier ? `, ${q.tier.label}` : ''}${q.price != null ? `, ${euro(q.price)}` : ''}`} />
    </div>
  )
}
