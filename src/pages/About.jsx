import { Link } from 'react-router-dom'
import { Meta } from '../lib/head.jsx'
import { organisation } from '../lib/schema.js'
import PageHead from '../components/PageHead.jsx'

const PEOPLE = [
  ['Inés Calatayud', 'Type designer. Ten years drawing wayfinding systems for transport operators before Counter. Draws Tramo and Cruce.'],
  ['Marc Vidal', 'Font engineer. Builds the variable masters, the production pipeline and this website. Draws Pauta.'],
  ['Noor Haddad', 'Type designer and editor. Came from book publishing; responsible for figures, diacritics and anything typeset at length. Draws Glosa and Rótulo.'],
]

export default function About() {
  return (
    <>
      <Meta title="About" description="Counter is a three-person type foundry in Valencia, founded in 2019 to make typefaces for small sizes." path="/about" jsonLd={[organisation()]} />
      <div className="wrap">
        <PageHead title="About Counter">A three-person foundry in Valencia, founded in 2019, working on the small end of typography.</PageHead>
        <div className="copy">
          <p>
            We make typefaces for the places type is read small, quickly or from a distance: interfaces, signs, footnotes,
            labels, timetables. Every family starts at nine pixels and is checked on cheap screens before anything is
            drawn large. The <Link to="/journal/why-we-start-at-nine-pixels">long version is in the journal</Link>.
          </p>
          <p>
            The name is the term for the space inside a letter. At large sizes counters are style; at small sizes they are
            what keeps an e from becoming a c.
          </p>
        </div>
        <section className="section">
          <h2>People</h2>
          <dl className="people">
            {PEOPLE.map(([n, d]) => <div key={n}><dt>{n}</dt><dd>{d}</dd></div>)}
          </dl>
        </section>
        <section className="section notice read">
          <h2>A note on what is real</h2>
          <p>
            Counter, the three people above and the five family names are fictional. The site is a portfolio project. The
            typefaces shown are real open-licence fonts by other designers, credited on every page. <Link to="/journal/on-placeholders">Why and whose</Link>.
          </p>
        </section>
      </div>
    </>
  )
}
