import { Link } from 'react-router-dom'
import { Meta } from '../lib/head.jsx'
import PageHead from '../components/PageHead.jsx'
import { families } from '../lib/families.js'

export function Legal() {
  return (
    <>
      <Meta title="Legal and credits" description="Font credits and licences, and the notice that Counter is fictional." path="/legal" />
      <div className="wrap">
        <PageHead title="Legal and credits" />
        <div className="copy">
          <h2>Counter is fictional</h2>
          <p>Counter, its people, its address and its typeface names are invented for a portfolio project. Nothing on this site is offered for sale, and no licence is granted by the calculator or the forms.</p>
          <h2>Typefaces</h2>
          <p>Each family is shown with an open-licence typeface by another designer, self-hosted under its licence, with the licence text alongside the files.</p>
          <ul>
            {families.map((f) => (
              <li key={f.slug}>
                <strong>{f.name}</strong> is shown in <a href={f.source.url} rel="noopener">{f.source.font}</a>, by {f.source.designer}. {f.source.licence}.
                {' '}Copyright notice in the file: “{f.meta.copyrightInFile}”. <a href={`/fonts/v1/${f.slug}/OFL.txt`}>Licence text</a>.
                {' '}The files served here are subsets of the originals, without hinting.
              </li>
            ))}
            <li><strong>Counter UI</strong> is a subset of <a href="https://github.com/googlefonts/roboto-classic" rel="noopener">Roboto</a> by Christian Robertson (Google), SIL Open Font License 1.1, renamed because it is modified. <a href="/fonts/v1/ui/OFL.txt">Licence text</a>.</li>
          </ul>
          <h2>Code</h2>
          <p>The site's own code is the author's portfolio work.</p>
        </div>
      </div>
    </>
  )
}

export function Privacy() {
  return (
    <>
      <Meta title="Privacy" description="What Counter's site stores about you: very little." path="/privacy" />
      <div className="wrap">
        <PageHead title="Privacy" />
        <div className="copy">
          <p>No cookies, no analytics, no third-party scripts, and no fonts loaded from anyone else's servers.</p>
          <p>The tester keeps your settings in the page address only. Nothing you type in it is sent anywhere.</p>
          <p><strong>Enquiries</strong> (licence, trial, custom, contact): we keep your name, email and message to answer you and delete them after 90 days. <strong>Newsletter</strong>: we keep only your email address until you unsubscribe.</p>
          <p>Form submissions are rate-limited by IP address; the address is held in memory for at most ten minutes and never written down.</p>
          <p>To have anything deleted, <Link to="/contact">write to us</Link>.</p>
        </div>
      </div>
    </>
  )
}
