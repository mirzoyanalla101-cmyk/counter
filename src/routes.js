// Every URL the site has, for prerendering and the sitemap.
import { families } from './lib/families.js'
import { pieces } from './content/journal/index.js'

export function allRoutes() {
  const fam = families.flatMap((f) => f.pages.map((p) => (p === 'specimen' ? `/typefaces/${f.slug}` : `/typefaces/${f.slug}/${p}`)))
  return [
    '/', '/typefaces', ...fam, '/tester', '/about', '/process', '/custom', '/licensing',
    '/journal', ...pieces.map((p) => `/journal/${p.slug}`), '/trials', '/contact', '/legal', '/privacy', '/search',
  ]
}
