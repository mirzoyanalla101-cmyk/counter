import { Link, useParams } from 'react-router-dom'
import { Meta } from '../lib/head.jsx'
import { organisation, breadcrumbs, article } from '../lib/schema.js'
import { getPiece } from '../content/journal/index.js'
import Render from '../content/render.jsx'
import { date } from './Journal.jsx'
import NotFound from './NotFound.jsx'

export default function JournalPiece() {
  const { slug } = useParams()
  const p = getPiece(slug)
  if (!p) return <NotFound />
  return (
    <>
      <Meta title={p.title} description={p.dek} path={`/journal/${p.slug}`} type="article"
        jsonLd={[organisation(), article(p), breadcrumbs([['Journal', '/journal'], [p.title, `/journal/${p.slug}`]])]} />
      <article className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link to="/journal">Journal</Link></li></ol></nav>
        <header className="page-head read">
          <h1 className="j-h1">{p.title}</h1>
          <p>{p.dek}</p>
          <p className="small muted">{p.author} · <time dateTime={p.date}>{date(p.date)}</time> · {p.words} words</p>
        </header>
        <div className="prose"><Render text={p.body} /></div>
        <p className="small muted section read">Set in Tramo at 17 pixels with 1.6 leading, about 66 characters a line. Tramo is shown in Bitter by Sol Matas (SIL OFL 1.1).</p>
      </article>
    </>
  )
}
