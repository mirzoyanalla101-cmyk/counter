// POST /api/enquiry  { kind, subject, name, email, message, website }
// Stores the minimum needed to reply and queues it. `website` is a honeypot.
import { readJson, send, clean, isEmail, limited } from './_lib/http.js'
import { enqueue } from './_lib/outbox.js'

const KINDS = ['licence', 'trial', 'custom', 'contact']

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' })
  if (limited(req)) return send(res, 429, { error: 'Too many messages from here. Try again in a few minutes.' })
  let b
  try { b = await readJson(req) } catch (e) { return send(res, e.status || 400, { error: 'That request was not readable.' }) }
  if (b.website) return send(res, 200, { ok: true }) // a bot filled the hidden field: pretend
  const msg = {
    kind: KINDS.includes(b.kind) ? b.kind : 'contact',
    subject: clean(b.subject, 200),
    name: clean(b.name, 100),
    email: clean(b.email, 200).toLowerCase(),
    message: clean(b.message, 2000),
  }
  if (!msg.name) return send(res, 422, { error: 'Please give a name.' })
  if (!isEmail(msg.email)) return send(res, 422, { error: 'That email address does not look right.' })
  try { await enqueue('enquiry', msg) } catch { return send(res, 503, { error: 'We could not save that just now. Try again, or email us.' }) }
  return send(res, 202, { ok: true })
}
