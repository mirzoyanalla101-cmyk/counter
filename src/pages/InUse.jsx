// The face at work. These are Counter's own settings, not commissions: the
// foundry is fictional and has no clients, and the page says so (brief 5.4).
// One template for every family: the four compositions take the face as a
// variable, so a new family needs no new CSS.
import Credit from '../components/Credit.jsx'
import { useFontStatus } from '../lib/fonts.js'
import { getFamily } from '../lib/families.js'

export default function InUse({ fam }) {
  useFontStatus(fam)
  const pair = getFamily(fam.pairWith)
  const v = { '--face': fam.css, '--pair': pair.css }
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>{fam.name} in use</h1>
        <p>Four settings we made ourselves to see {fam.name} at work: a book page, a sign, an interface and a poster. None of them is client work.</p>
      </div>
      <div className="inuse" style={v}>
        <figure className="iu iu-book">
          <div className="iu-frame">
            <p className="iu-run">Chapter 3 · The timetable</p>
            <p className="iu-text">{fam.sample} {fam.problem}</p>
            <p className="iu-text">The second edition corrected 41 errors and introduced 6 new ones, which is about the usual ratio.</p>
            <p className="iu-folio tnum">47</p>
          </div>
          <figcaption>A book page at 10.5/15 pt, 62 characters a line. Our setting.</figcaption>
        </figure>
        <figure className="iu iu-sign">
          <div className="iu-frame">
            <p className="iu-arrow" aria-hidden="true">→</p>
            <p className="iu-dest">Estación del Norte</p>
            <p className="iu-sub">Platforms 1–6 · 4 min</p>
          </div>
          <figcaption>A wayfinding panel, white on near-black, read from six metres. Our setting.</figcaption>
        </figure>
        <figure className="iu iu-ui">
          <div className="iu-frame">
            <p className="iu-title">Ajustes</p>
            {['Notifications', 'Language · Español', 'Text size · Larger', 'Signed-in devices · 2'].map((r) => (
              <p key={r} className="iu-row">{r}<span aria-hidden="true">›</span></p>
            ))}
            <p className="iu-note">Changes are saved as you make them.</p>
          </div>
          <figcaption>A settings screen at phone size: 17px rows, 13px notes. Our setting.</figcaption>
        </figure>
        <figure className="iu iu-poster">
          <div className="iu-frame">
            <p className="iu-big">{fam.bigWord}</p>
            <p className="iu-meta">Valencia · 14–22 March · Free entry</p>
          </div>
          <figcaption>A poster headline at full width. Our setting.</figcaption>
        </figure>
      </div>
      <div className="section"><Credit fam={fam} long /></div>
    </div>
  )
}
