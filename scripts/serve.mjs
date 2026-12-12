// A tiny static server that behaves like Vercel with cleanUrls: /a/b serves
// dist/a/b/index.html, missing paths get dist/404.html with status 404, and
// fonts get the same immutable cache header as production. For local checks
// of the prerendered build:  node scripts/serve.mjs  ->  http://localhost:4173
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const root = new URL('../dist/', import.meta.url).pathname
const port = Number(process.env.PORT || 4173)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' }

async function find(path) {
  const clean = normalize(decodeURIComponent(path)).replace(/^(\.\.[/\\])+/, '')
  for (const p of [clean, join(clean, 'index.html'), `${clean}.html`]) {
    try { const f = join(root, p); if ((await stat(f)).isFile()) return f } catch {}
  }
  return null
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  const file = await find(url.pathname)
  const target = file || join(root, '404.html')
  const headers = { 'content-type': TYPES[extname(target)] || 'application/octet-stream' }
  if (url.pathname.startsWith('/fonts/v1/')) headers['cache-control'] = 'public, max-age=31536000, immutable'
  res.writeHead(file ? 200 : 404, headers)
  res.end(await readFile(target))
}).listen(port, () => console.log(`http://localhost:${port}`))
