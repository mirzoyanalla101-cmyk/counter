import { Link } from 'react-router-dom'
import { Meta } from '../lib/head.jsx'
import { organisation, breadcrumbs } from '../lib/schema.js'
import PageHead from '../components/PageHead.jsx'
import Newsletter from '../components/Newsletter.jsx'
import { pieces } from '../content/journal/index.js'

const date = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function Journal() {
  return (
    <>
      <Meta title="Journal" description="Writing about type at small sizes, variable fonts, signs and figures, from Counter." path="/journal"
        jsonLd={[organisation(), breadcrumbs([['Journal', '/journal']])]} />
      <div className="wrap">
        <PageHead title="Journal">Notes from the drawing table, with numbers where we have them.</PageHead>
        <ol className="journal-list">
          {pieces.map((p) => (
            <li key={p.slug}>
              <Link to={`/journal/${p.slug}`} className="journal-item">
                <span className="j-title">{p.title}</span>
                <span className="j-dek">{p.dek}</span>
                <span className="small muted">{p.author} · <time dateTime={p.date}>{date(p.date)}</time> · {p.readMinutes} min</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="section read"><Newsletter /></div>
      </div>
    </>
  )
}
export { date }
