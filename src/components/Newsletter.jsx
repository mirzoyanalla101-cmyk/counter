import { useState } from 'react'

export default function Newsletter() {
  const [state, setState] = useState('idle')
  const submit = async (e) => {
    e.preventDefault()
    const email = new FormData(e.currentTarget).get('email')
    setState('sending')
    try {
      const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) })
      setState(r.ok ? 'sent' : 'error')
    } catch { setState('offline') }
  }
  if (state === 'sent') return <p className="notice" role="status">Thanks. You would get one email when a new piece is published, about four a year.</p>
  return (
    <form className="stack" onSubmit={submit}>
      <h2>New pieces by email</h2>
      <p className="muted">About four emails a year. We keep only your address, and you can leave from any email.</p>
      <div className="row nl-row">
        <div style={{ flex: '1 1 14rem' }}><label htmlFor="nl">Email</label><input id="nl" name="email" type="email" required autoComplete="email" /></div>
        <button type="submit" className="btn-primary" disabled={state === 'sending'} style={{ alignSelf: 'end' }}>Subscribe</button>
      </div>
      {state === 'error' && <p className="notice" role="alert">That address did not work. Check it and try again.</p>}
      {state === 'offline' && <p className="notice" role="alert">The sign-up is not answering right now. Nothing was saved; try again later.</p>}
    </form>
  )
}
