// The outbox. A request handler never sends email itself: it records a
// message and returns. /api/jobs/flush (a Vercel cron, or a manual call with
// the secret) sends what is waiting. If sending fails, messages stay queued.
//
// Storage: with DATABASE_URL (Neon), rows go in the `outbox` table through
// Neon's HTTP SQL endpoint. Without it, an in-memory queue per instance - fine
// for a demo, lost on a cold start, and said so in the README.

const memory = []

async function sql(query, params = []) {
  const url = process.env.DATABASE_URL
  const host = new URL(url.replace(/^postgres(ql)?:/, 'https:')).host
  const r = await fetch(`https://${host}/sql`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'neon-connection-string': url },
    body: JSON.stringify({ query, params }),
  })
  if (!r.ok) throw new Error(`db ${r.status}`)
  return (await r.json()).rows
}

export async function enqueue(kind, payload) {
  if (process.env.DATABASE_URL) {
    await sql('insert into outbox (kind, payload) values ($1, $2)', [kind, JSON.stringify(payload)])
  } else {
    memory.push({ id: memory.length + 1, kind, payload, created_at: new Date().toISOString() })
  }
}

export async function takeBatch(limit = 20) {
  if (process.env.DATABASE_URL) {
    return sql('select id, kind, payload from outbox where sent_at is null order by id limit $1', [limit])
  }
  return memory.filter((m) => !m.sent_at).slice(0, limit)
}

export async function markSent(id) {
  if (process.env.DATABASE_URL) return sql('update outbox set sent_at = now() where id = $1', [id])
  const m = memory.find((x) => x.id === id)
  if (m) m.sent_at = new Date().toISOString()
}

// Retention: enquiries are deleted 90 days after they were sent (privacy page).
export async function purge() {
  if (process.env.DATABASE_URL) return sql("delete from outbox where sent_at < now() - interval '90 days'")
}
