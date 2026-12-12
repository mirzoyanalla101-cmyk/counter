// Renders every route to static HTML after `vite build`, so crawlers, link
// previews and visitors without JavaScript get real content and per-page
// metadata. Also writes sitemap.xml and 404.html.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'

const dist = new URL('../dist/', import.meta.url).pathname
const ssr = new URL('../dist-ssr/entry-server.js', import.meta.url)
const { render, allRoutes, headToHtml } = await import(ssr)
const template = readFileSync(join(dist, 'index.html'), 'utf8')

const page = (url) => {
  const { html, head } = render(url)
  return template.replace('<!--head-->', headToHtml(head)).replace('<!--app-->', html)
}

const routes = allRoutes()
for (const url of routes) {
  const file = url === '/' ? join(dist, 'index.html') : join(dist, url, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, page(url))
}
writeFileSync(join(dist, '404.html'), page('/this-page-does-not-exist'))

const site = (process.env.VITE_SITE_URL || 'https://counter-foundry.vercel.app').replace(/\/$/, '')
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${site}${r === '/' ? '/' : r}</loc></url>`).join('\n')}
</urlset>
`)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`)
rmSync(new URL('../dist-ssr/', import.meta.url).pathname, { recursive: true, force: true })
console.log(`prerendered ${routes.length} routes + 404`)
