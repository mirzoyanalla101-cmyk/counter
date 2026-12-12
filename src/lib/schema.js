// Structured data, written by hand (brief 7.4). Validated with the Schema.org
// validator; see README for the result.
import { SITE } from './head.jsx'
import { prices } from './pricing.js'

export const organisation = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Counter',
  url: SITE.url,
  logo: `${SITE.url}/favicon.svg`,
  description: `${SITE.description} Counter is fictional; the typefaces shown are open-licence placeholders by their real designers.`,
  address: { '@type': 'PostalAddress', addressLocality: 'Valencia', addressCountry: 'ES' },
})

export const breadcrumbs = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({
    '@type': 'ListItem', position: i + 1, name, item: SITE.url + path,
  })),
})

export const product = (fam) => {
  const p = prices(fam)
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${fam.name} typeface`,
    description: fam.line,
    category: 'Typeface',
    brand: { '@type': 'Brand', name: 'Counter' },
    image: `${SITE.url}/cards/${fam.slug}.png`,
    url: `${SITE.url}/typefaces/${fam.slug}`,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'EUR',
      lowPrice: p.low,
      highPrice: p.high,
      offerCount: p.count,
      availability: 'https://schema.org/InStock',
    },
  }
}

export const article = (piece) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: piece.title,
  description: piece.dek,
  datePublished: piece.date,
  author: { '@type': 'Person', name: piece.author },
  publisher: { '@type': 'Organization', name: 'Counter', logo: { '@type': 'ImageObject', url: `${SITE.url}/favicon.svg` } },
  image: `${SITE.url}/cards/counter.png`,
  mainEntityOfPage: `${SITE.url}/journal/${piece.slug}`,
})
