// One tester for all faces (IA.md 1.4), plus a smaller one on each specimen.
// The text alternative below is the honest part of the accessibility work: a
// visual tester means little to a blind visitor, so the same decisions are
// offered in words.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Meta } from '../lib/head.jsx'
import { organisation } from '../lib/schema.js'
import Tester from '../tester/Tester.jsx'
import { families, getFamily, familyPath, axisSummary } from '../lib/families.js'
import { availableFeatures } from '../tester/features.js'
import { prices, euro } from '../lib/pricing.js'

export default function TesterPage() {
  const [face, setFace] = useState('tramo')
  const [key, setKey] = useState(0)
  // ?face=cruce from a specimen's "Test it" link (read after hydration).
  useEffect(() => {
    const p = new URLSearchParams(location.search)
    const f = p.get('face')
    if (!p.get('s') && f && getFamily(f) && f !== face) { setFace(f); setKey((k) => k + 1) }
  }, [])

  return (
    <>
      <Meta title="Type tester" description="Set your own words in any Counter typeface: size, leading, spacing, every variable axis and OpenType feature, side by side, in a link you can send." path="/tester" jsonLd={[organisation()]} />
      <div className="wrap">
        <header className="page-head tester-head">
          <h1>Tester</h1>
          <p>Type your own words. Everything you set is kept in the address, so you can send the exact setting to someone.</p>
        </header>
        <Tester key={key} initialFace={face} />

        <section className="section" aria-labelledby="alt">
          <h2 id="alt">The typefaces in words</h2>
          <div className="copy">
            <p>
              This tester is visual and cannot tell you how a face looks if you cannot see it. Below is what it would
              show, in text: what each face is for, the ranges it can be set in, its features, its character set and its
              licence.
            </p>
          </div>
          <dl className="alt-list">
            {families.map((f) => (
              <div key={f.slug}>
                <dt><Link to={familyPath(f)}>{f.name}</Link>, for {f.for.toLowerCase()}</dt>
                <dd>
                  {f.line} Variable axes: {axisSummary(f)}. Named instances: {f.meta.instances.map((i) => i.name).join(', ')}.
                  OpenType features: {availableFeatures(f.meta).map((x) => x.label.toLowerCase()).join(', ') || 'none beyond kerning'}.
                  {' '}{f.meta.textGlyphCount} characters in the web font. Licences from {euro(prices(f).low)}.
                  Shown with {f.source.font} by {f.source.designer}, {f.source.licence}.
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  )
}
