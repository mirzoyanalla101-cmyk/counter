import { Link, NavLink } from 'react-router-dom'
import { familyPath, PAGE_LABEL } from '../lib/families.js'

export default function FamilyHeader({ fam, page }) {
  return (
    <div className="wrap">
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li><Link to="/typefaces">Typefaces</Link></li>
          <li><Link to={familyPath(fam)} aria-current={page === 'specimen' ? 'page' : undefined}>{fam.name}</Link></li>
          {page !== 'specimen' && <li aria-current="page">{PAGE_LABEL[page]}</li>}
        </ol>
      </nav>
      <nav className="fam-nav" aria-label={`${fam.name} pages`}>
        {fam.pages.map((p) => (
          <NavLink key={p} to={familyPath(fam, p)} end>{PAGE_LABEL[p]}</NavLink>
        ))}
        <NavLink to={`/tester?face=${fam.slug}`}>Test it</NavLink>
      </nav>
    </div>
  )
}
