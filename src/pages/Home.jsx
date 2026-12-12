import { Link } from 'react-router-dom'
import { Meta } from '../lib/head.jsx'
import { organisation } from '../lib/schema.js'
import FamilyRows from '../components/FamilyRows.jsx'
import Editable from '../tester/Editable.jsx'
import { getFamily } from '../lib/families.js'
import { useFontStatus } from '../lib/fonts.js'
import { pieces } from '../content/journal/index.js'

// The home page fetches two font files: the interface font and Tramo, for the
// one live line. The five family names are outlines, not fonts (TYPE.md 3.5).
export default function Home() {
  const tramo = getFamily('tramo')
  const status = useFontStatus(tramo)
  return (
    <>
      <Meta path="/" jsonLd={[organisation()]} />
      <section className="wrap home-top">
        <h1>Typefaces for the small end.</h1>
        <p className="lede">
          Counter is a three-person foundry in Valencia. We draw type for the places it is read small, fast or from far
          away: interface labels, station signs, footnotes, the back of a ticket.
        </p>
      </section>

      <section className="wrap home-try" aria-labelledby="try-h">
        <h2 id="try-h" className="eyebrow">Set your own words in Tramo</h2>
        <div className="home-line" data-font={status}>
          <Editable className="sample" style={{ fontFamily: tramo.css, fontWeight: 500 }} label="Editable sample in Tramo: type to replace it" text="Type your client’s name" />
        </div>
        <p className="copy muted">
          The tester sets your text in any of our faces, at any size, weight, width and optical size the font allows, so
          you can see whether it works before you pay for it. <Link to="/tester">Open the tester</Link>
        </p>
      </section>

      <section className="wrap section" aria-labelledby="fam-h">
        <div className="section-title"><h2 id="fam-h">Five families</h2><Link to="/typefaces" className="small">All typefaces</Link></div>
        <FamilyRows />
      </section>

      <section className="wrap section grid-2">
        <div className="stack">
          <h2>Licensing in one number</h2>
          <p className="copy">Pick desktop, web or app, give one number, and the price appears. No annual fees, no per-page-view meters, no call.</p>
          <p><Link to="/licensing">How licensing works</Link></p>
        </div>
        <div className="stack">
          <h2>From the journal</h2>
          <ul className="plain-list">
            {pieces.slice(0, 3).map((p) => <li key={p.slug}><Link to={`/journal/${p.slug}`}>{p.title}</Link> <span className="small muted">· {p.readMinutes} min</span></li>)}
          </ul>
        </div>
      </section>
    </>
  )
}
