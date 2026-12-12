import { Link } from 'react-router-dom'
import { Meta } from '../lib/head.jsx'
import FamilyRows from '../components/FamilyRows.jsx'

export default function NotFound() {
  return (
    <>
      <Meta title="Page not found" description="This page does not exist." path="/404" />
      <div className="wrap">
        <header className="page-head">
          <h1>Nothing here</h1>
          <p>The address may be mistyped, or the page has moved. The typefaces are below; the <Link to="/search">search</Link> finds families, characters and journal pieces.</p>
        </header>
        <FamilyRows />
      </div>
    </>
  )
}
