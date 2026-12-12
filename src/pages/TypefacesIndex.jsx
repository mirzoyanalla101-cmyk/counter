import { Meta } from '../lib/head.jsx'
import { organisation, breadcrumbs } from '../lib/schema.js'
import PageHead from '../components/PageHead.jsx'
import FamilyRows from '../components/FamilyRows.jsx'

export default function TypefacesIndex() {
  return (
    <>
      <Meta title="Typefaces" description="Five Counter families: Tramo, Cruce, Pauta, Glosa and Rótulo, for screen text, signs, interfaces, books and display." path="/typefaces"
        jsonLd={[organisation(), breadcrumbs([['Typefaces', '/typefaces']])]} />
      <div className="wrap">
        <PageHead title="Typefaces">Five families, each drawn for one job. Every one is variable: one file per style, every weight in between.</PageHead>
        <FamilyRows detailed />
        <p className="small muted section">Each family is shown with an open-licence typeface by another designer as a placeholder; the credits are on every family page and in the footer.</p>
      </div>
    </>
  )
}
