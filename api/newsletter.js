// POST /api/newsletter  { email }  - stores only the address.
import { readJson, send, clean, isEmail, limited } from './_lib/http.js'
import { enqueue } from './_lib/outbox.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' })
  if (limited(req, 3)) return send(res, 429, { error: 'Too many requests. Try again later.' })
  let b
  try { b = await readJson(req, 1024) } catch (e) { return send(res, e.status || 400, { error: 'Unreadable request.' }) }
  const email = clean(b.email, 200).toLowerCase()
  if (!isEmail(email)) return send(res, 422, { error: 'That email address does not look right.' })
  try { await enqueue('newsletter', { email }) } catch { return send(res, 503, { error: 'Not saved. Try again later.' }) }
  return send(res, 202, { ok: true })
}
