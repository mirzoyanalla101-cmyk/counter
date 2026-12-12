// GET /api/jobs/flush - sends queued messages. Called by the Vercel cron in
// vercel.json (which sends the CRON_SECRET as a bearer token) or by hand.
// With RESEND_API_KEY set, messages go to NOTIFY_EMAIL through Resend's HTTP
// API; without it they are logged, which is the honest demo behaviour.
import { send } from '../_lib/http.js'
import { takeBatch, markSent, purge } from '../_lib/outbox.js'

async function deliver(item) {
  const text = Object.entries(item.payload).map(([k, v]) => `${k}: ${v}`).join('\n')
  if (!process.env.RESEND_API_KEY || !process.env.NOTIFY_EMAIL) {
    console.log(`[outbox] ${item.kind} #${item.id} (no mail provider configured)`)
    return true
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: 'Counter <onboarding@resend.dev>', to: process.env.NOTIFY_EMAIL, subject: `[Counter] ${item.kind}`, text }),
  })
  return r.ok
}

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) return send(res, 401, { error: 'Unauthorised.' })
  const batch = await takeBatch()
  let sent = 0
  for (const item of batch) {
    try { if (await deliver(item)) { await markSent(item.id); sent++ } } catch { /* stays queued */ }
  }
  await purge()
  return send(res, 200, { queued: batch.length, sent })
}
