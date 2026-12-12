// Each OpenType feature this font has, shown before and after in real words.
// The toggle cross-fades between the two states instead of snapping, so the
// eye sees exactly which letters change (MOTION.md 6.3).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { availableFeatures } from '../tester/features.js'
import FeatureDemo, { FeatureSample } from '../tester/FeatureDemo.jsx'
import Credit from '../components/Credit.jsx'
import { useFontStatus } from '../lib/fonts.js'

function FeatureRow({ fam, f }) {
  const [on, setOn] = useState(true)
  const word = f.word || f.demo(f.chars)
  return (
    <section className="feature-row" aria-labelledby={`f-${f.tag}`}>
      <div className="feature-head">
        <h2 id={`f-${f.tag}`}>{f.label} <span className="tag">{f.tag}</span></h2>
        <button type="button" aria-pressed={on} onClick={() => setOn(!on)}>{on ? 'Showing with' : 'Showing without'} {f.tag}</button>
      </div>
      <div className="xfade" aria-live="polite">
        <span className="xf-layer" data-on={!on} aria-hidden={on}><FeatureSample feature={f} on={false} family={fam.css} text={word} /></span>
        <span className="xf-layer" data-on={on} aria-hidden={!on}><FeatureSample feature={f} on family={fam.css} text={word} /></span>
      </div>
      <FeatureDemo feature={f} family={fam.css} />
    </section>
  )
}

export default function Features({ fam }) {
  useFontStatus(fam)
  const feats = availableFeatures(fam.meta)
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>{fam.name}: OpenType features</h1>
        <p>{feats.length} features, read from the font file. Each is applied with its CSS property and can be toggled in the <Link to={`/tester?face=${fam.slug}`}>tester</Link>.</p>
      </div>
      {feats.map((f) => <FeatureRow key={f.tag} fam={fam} f={f} />)}
      <div className="section"><Credit fam={fam} long /></div>
    </div>
  )
}
