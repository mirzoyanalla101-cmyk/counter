// The pieces that make a specimen a specimen (brief 5.1): a waterfall weighted
// toward the small sizes, paragraphs at the sizes text actually lives at, the
// character set at a glance, and a pairing.
import { Link } from 'react-router-dom'
import { getFamily, familyPath } from '../lib/families.js'

// Where a face stops working is at the small end, so most steps are there.
const WATERFALL = [96, 64, 40, 28, 20, 16, 14, 13, 12, 11, 10, 9, 8]

// Weight comes from font-weight (inherited 400), optical size from
// font-optical-sizing: auto - the high-level properties, per TYPE.md 0.3.

export function Waterfall({ fam }) {
  const line = fam.sample.split(/(?<=\.)\s/)[0]
  return (
    <div className="waterfall">
      {WATERFALL.map((px) => (
        <div key={px} className="wf-row">
          <span className="wf-size tnum">{px}</span>
          <p style={{ fontFamily: fam.css, fontSize: `${px}px` }}>{line}</p>
        </div>
      ))}
    </div>
  )
}

export function Paragraphs({ fam }) {
  return (
    <div className="paras">
      {[10, 12, 16].map((px) => (
        <figure key={px}>
          <figcaption className="tnum">{px}px / {px === 10 ? '1.5' : px === 12 ? '1.45' : '1.5'}</figcaption>
          <p style={{ fontFamily: fam.css, fontSize: `${px}px`, lineHeight: px === 12 ? 1.45 : 1.5 }}>
            {fam.sample} {fam.problem}
          </p>
        </figure>
      ))}
    </div>
  )
}

const SET = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789 &@?!¿¡()[]{}', 'ÁÉÍÓÚÑÇàèòüßøæœ€£$%‰']

export function CharStrip({ fam }) {
  return (
    <div className="charstrip" style={{ fontFamily: fam.css }} aria-label={`Basic character set of ${fam.name}`}>
      {SET.map((r) => <p key={r}>{r}</p>)}
      <p className="small muted" style={{ fontFamily: 'var(--face-ui)' }}>
        {fam.meta.textGlyphCount} characters in the web font; more in the full set.{' '}
        <Link to={familyPath(fam, 'characters')}>See every glyph</Link>
      </p>
    </div>
  )
}

const TEXT_FACES = ['tramo', 'glosa']

export function Pairing({ fam }) {
  const other = getFamily(fam.pairWith)
  const isText = TEXT_FACES.includes(fam.slug)
  const head = isText ? other : fam
  const body = isText ? fam : other
  return (
    <div className="pairing">
      <article className="pair-sample">
        <p className="pair-eyebrow" style={{ fontFamily: body.css }}>Valencia · Transport</p>
        <h3 style={{ fontFamily: head.css, fontWeight: Math.min(650, head.meta.axes.find((a) => a.tag === 'wght').max) }}>
          Night trams return to the old centre
        </h3>
        <p style={{ fontFamily: body.css }}>{body.sample}</p>
      </article>
      <p className="small muted">
        Headline in <Link to={familyPath(head)}>{head.name}</Link>, text in <Link to={familyPath(body)}>{body.name}</Link>.{' '}
        {isText ? `${fam.name} carries the reading; ${other.name} gives the headline a different texture without competing.`
          : `${fam.name} takes the headline; ${other.name} is built for the text underneath.`}
      </p>
    </div>
  )
}
