// Per-page metadata. During prerender, pages write into a collector that
// scripts/prerender.mjs turns into <head> tags; in the browser the same call
// updates document.head after navigation.
import { createContext, useContext, useEffect } from 'react'

export const SITE = {
  name: 'Counter',
  url: (import.meta.env?.VITE_SITE_URL || 'https://counter-foundry.vercel.app').replace(/\/$/, ''),
  tagline: 'Type for the small end',
  description: 'Counter is a small type foundry in Valencia making typefaces for labels, signs, footnotes and the other places type is read small.',
}

export const HeadContext = createContext(null)

export function buildHead({ title, description, path = '/', image = '/cards/counter.png', type = 'website', jsonLd = [] }) {
  const full = title ? `${title} — ${SITE.name}` : `${SITE.name} — ${SITE.tagline}`
  const url = SITE.url + path
  const img = SITE.url + image
  const desc = description || SITE.description
  return { title: full, description: desc, url, image: img, type, jsonLd }
}

export function headToHtml(h) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const ld = h.jsonLd.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')
  return `<title>${esc(h.title)}</title>
<meta name="description" content="${esc(h.description)}">
<link rel="canonical" href="${esc(h.url)}">
<meta property="og:site_name" content="Counter">
<meta property="og:type" content="${esc(h.type)}">
<meta property="og:title" content="${esc(h.title)}">
<meta property="og:description" content="${esc(h.description)}">
<meta property="og:url" content="${esc(h.url)}">
<meta property="og:image" content="${esc(h.image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(h.title)}">
<meta name="twitter:description" content="${esc(h.description)}">
<meta name="twitter:image" content="${esc(h.image)}">
${ld}`
}

function setMeta(selector, attr, value) {
  const el = document.head.querySelector(selector)
  if (el) el.setAttribute(attr, value)
}

export function Meta(props) {
  const collector = useContext(HeadContext)
  const h = buildHead(props)
  if (collector) collector.head = h
  useEffect(() => {
    document.title = h.title
    setMeta('meta[name="description"]', 'content', h.description)
    setMeta('link[rel="canonical"]', 'href', h.url)
    for (const p of ['title', 'description', 'url', 'image', 'type']) setMeta(`meta[property="og:${p}"]`, 'content', h[p])
    for (const p of ['title', 'description', 'image']) setMeta(`meta[name="twitter:${p}"]`, 'content', h[p])
    document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove())
    for (const o of h.jsonLd) {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.textContent = JSON.stringify(o)
      document.head.appendChild(s)
    }
  }, [h.title, h.url])
  return null
}
