// One place that joins the editorial data (families.json) with what was read
// from the font files (data/fonts/*.json). Nothing else imports either directly.
import list from '../data/families.json'
import paths from '../data/namepaths.json'

const metas = import.meta.glob('../data/fonts/*.json', { eager: true, import: 'default' })

export const families = list.map((f) => ({
  ...f,
  meta: metas[`../data/fonts/${f.slug}.json`],
  namePath: paths[f.slug],
  css: `var(--face-${f.slug})`,
}))

export const bySlug = Object.fromEntries(families.map((f) => [f.slug, f]))
export const getFamily = (slug) => bySlug[slug] || null

export const PAGE_LABEL = {
  specimen: 'Specimen',
  characters: 'Characters',
  features: 'Features',
  'in-use': 'In use',
  licensing: 'Licensing',
}

export const familyPath = (f, page = 'specimen') =>
  page === 'specimen' ? `/typefaces/${f.slug}` : `/typefaces/${f.slug}/${page}`

export const axisSummary = (f) =>
  f.meta.axes.map((a) => `${a.name} ${a.min}–${a.max}`).join(' · ')

export const kb = (bytes) => `${Math.round(bytes / 1024)} KB`
