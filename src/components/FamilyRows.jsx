// The list of families, each name drawn from its own outlines. Rows, not a
// grid of identical cards: what differs between faces (purpose, axes, size of
// the character set) is what a row shows.
import { Link } from 'react-router-dom'
import NamePath from './NamePath.jsx'
import { families, familyPath, axisSummary } from '../lib/families.js'
import { prices, euro } from '../lib/pricing.js'

export default function FamilyRows({ detailed = false }) {
  return (
    <ul className="fam-rows">
      {families.map((f) => (
        <li key={f.slug}>
          <Link to={familyPath(f)} className="fam-row">
            <NamePath fam={f} height="clamp(2.5rem, 9vw, 4.5rem)" />
            <span className="fam-meta">
              <span className="fam-for">{f.for}</span>
              {detailed && <span className="fam-line">{f.line}</span>}
              <span className="small muted">{axisSummary(f)} · {f.meta.textGlyphCount}+ characters{detailed ? ` · from ${euro(prices(f).low)}` : ''}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
