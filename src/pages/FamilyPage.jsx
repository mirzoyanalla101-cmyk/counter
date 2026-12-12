// One template for every family page. A page a family does not have is a 404,
// not an empty page (IA.md: the cuts).
import { getFamily, familyPath, PAGE_LABEL } from '../lib/families.js'
import { Meta } from '../lib/head.jsx'
import { product, breadcrumbs, organisation } from '../lib/schema.js'
import FamilyHeader from '../components/FamilyHeader.jsx'
import Credit from '../components/Credit.jsx'
import Calculator from '../components/Calculator.jsx'
import Specimen from './Specimen.jsx'
import Characters from './Characters.jsx'
import Features from './Features.jsx'
import InUse from './InUse.jsx'
import NotFound from './NotFound.jsx'

const DESCRIBE = {
  specimen: (f) => `${f.name} is a typeface for ${f.for.toLowerCase()}. ${f.line} Test it with your own words.`,
  characters: (f) => `Every glyph in ${f.name}, searchable by character, name and code point, with metrics.`,
  features: (f) => `The OpenType features in ${f.name}, each shown before and after.`,
  'in-use': (f) => `${f.name} set in a book page, a sign, an interface and a poster.`,
  licensing: (f) => `What ${f.name} costs for desktop, web and app use. Work out your price in a few seconds.`,
}

function FamilyLicensing({ fam }) {
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>{fam.name}: licensing</h1>
        <p>One payment, no renewal. Choose the kind of use and give one number; the price and what it permits appear below.</p>
      </div>
      <Calculator fixed={fam.slug} />
      <div className="section"><Credit fam={fam} long /></div>
    </div>
  )
}

const PAGES = { specimen: Specimen, characters: Characters, features: Features, 'in-use': InUse, licensing: FamilyLicensing }

export default function FamilyPage({ slug, page }) {
  const fam = getFamily(slug)
  if (!fam || !fam.pages.includes(page)) return <NotFound />
  const Page = PAGES[page]
  const title = page === 'specimen' ? `${fam.name}, a typeface for ${fam.for.toLowerCase()}` : `${fam.name} ${PAGE_LABEL[page].toLowerCase()}`
  const crumbs = [['Typefaces', '/typefaces'], [fam.name, familyPath(fam)]]
  if (page !== 'specimen') crumbs.push([PAGE_LABEL[page], familyPath(fam, page)])
  return (
    <>
      <Meta
        title={title}
        description={DESCRIBE[page](fam)}
        path={familyPath(fam, page)}
        image={`/cards/${fam.slug}.png`}
        type={page === 'specimen' ? 'product' : 'website'}
        jsonLd={[organisation(), product(fam), breadcrumbs(crumbs)]}
      />
      <FamilyHeader fam={fam} page={page} />
      <Page key={fam.slug} fam={fam} />
    </>
  )
}
