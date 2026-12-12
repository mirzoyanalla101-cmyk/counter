// The specimen: the most important template (IA.md 1.3). Order, phone first:
// name + purpose + the face itself in a real word; waterfall; paragraphs at
// reading size; axes to play with; the character set; pairing; price.
import { Link } from 'react-router-dom'
import BigWord from '../specimen/BigWord.jsx'
import { Waterfall, Paragraphs, CharStrip, Pairing } from '../specimen/Blocks.jsx'
import MiniTester from '../specimen/MiniTester.jsx'
import Credit from '../components/Credit.jsx'
import { familyPath, axisSummary } from '../lib/families.js'
import { prices, euro, LICENCES } from '../lib/pricing.js'

export default function Specimen({ fam }) {
  const p = prices(fam)
  return (
    <>
      <section className="wrap spec-top">
        <div className="spec-id">
          <h1>{fam.name}</h1>
          <p className="spec-for">{fam.for}</p>
        </div>
        <p className="spec-line">{fam.line}</p>
        <BigWord fam={fam} />
        <Credit fam={fam} />
      </section>

      <section className="wrap section" aria-labelledby="wf">
        <div className="section-title"><h2 id="wf">Waterfall</h2><span className="small muted">96 to 8 pixels · Regular</span></div>
        <Waterfall fam={fam} />
      </section>

      <section className="wrap section" aria-labelledby="para">
        <div className="section-title"><h2 id="para">At reading size</h2><span className="small muted">Where most type actually lives</span></div>
        <Paragraphs fam={fam} />
      </section>

      <section className="wrap section" aria-labelledby="try">
        <div className="section-title">
          <h2 id="try">Try it</h2>
          <span className="small muted">{axisSummary(fam)}</span>
        </div>
        <MiniTester fam={fam} />
      </section>

      <section className="wrap section" aria-labelledby="chars">
        <div className="section-title"><h2 id="chars">Characters</h2><Link className="small" to={familyPath(fam, 'characters')}>All {fam.name} glyphs</Link></div>
        <CharStrip fam={fam} />
      </section>

      <section className="wrap section" aria-labelledby="pair">
        <h2 id="pair">Pairs with</h2>
        <Pairing fam={fam} />
      </section>

      <section className="wrap section" aria-labelledby="price">
        <h2 id="price">Price</h2>
        <div className="price-block">
          <p className="price-from">From {euro(p.low)}</p>
          <ul className="price-list">
            {Object.entries(LICENCES).map(([k, l]) => (
              <li key={k}><strong>{l.label}</strong> {l.tiers.map((t) => `${euro(Math.round(fam.basePrice * t.x))} for ${t.label}`).join(' · ')}</li>
            ))}
          </ul>
          <p className="row">
            <Link className="btn-link" to={familyPath(fam, 'licensing')}>Work out your price</Link>
            <Link to="/trials">Ask for a trial</Link>
          </p>
          <p className="small muted">One payment, no renewal. Counter is fictional: nothing is actually sold.</p>
        </div>
      </section>

      <section className="wrap section">
        <h2>About {fam.name}</h2>
        <div className="copy">
          <p>{fam.problem}</p>
          <p className="muted">Drawn, in this fiction, by {fam.designer}.</p>
          <Credit fam={fam} long />
        </div>
      </section>
    </>
  )
}
