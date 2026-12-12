// The fictional-foundry notice and every font credit, on every page (brief 7.7).
import { Link } from 'react-router-dom'
import { families } from '../lib/families.js'

export default function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div>
          <h2>Counter is fictional</h2>
          <p>
            Counter, its designers and its typeface names are invented for a portfolio project. The typefaces you see
            are real open-licence fonts by other people, shown as placeholders with their designers credited. Nothing
            here is for sale.
          </p>
        </div>
        <div>
          <h2>Typefaces shown, and who made them</h2>
          <ul>
            {families.map((f) => (
              <li key={f.slug}>
                {f.name} is shown in <a href={f.source.url} rel="noopener">{f.source.font}</a> by {f.source.designer}.{' '}
                {f.source.licence}.
              </li>
            ))}
            <li>
              The interface is set in a subset of <a href="https://github.com/googlefonts/roboto-classic" rel="noopener">Roboto</a> by
              Christian Robertson (Google), SIL Open Font License 1.1, renamed Counter UI.
            </li>
          </ul>
        </div>
        <div className="foot-links">
          <h2>Counter</h2>
          <ul>
            <li><Link to="/trials">Trial fonts</Link></li>
            <li><Link to="/process">Process</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/legal">Legal and credits</Link></li>
            <li><Link to="/privacy">Privacy</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
