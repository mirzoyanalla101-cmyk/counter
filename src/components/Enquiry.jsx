// Licence enquiry. Posts to /api/enquiry; if the API is down the site still
// works - the form offers the same message as an email instead.
import { useState } from 'react'

export const CONTACT_EMAIL = 'hola@counter-foundry.example'

export default function Enquiry({ subject, kind = 'licence', cta = 'Send enquiry' }) {
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const body = { kind, subject, name: form.get('name'), email: form.get('email'), message: form.get('message'), website: form.get('website') }
    setState('sending'); setError('')
    try {
      const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      const j = await r.json().catch(() => ({}))
      if (r.ok) setState('sent')
      else { setState('idle'); setError(j.error || 'That did not go through.') }
    } catch {
      setState('offline')
    }
  }

  if (state === 'sent') return <p className="notice" role="status">Thank you. In a real foundry someone would reply within two working days. Counter is fictional, so nobody will - but your message reached the server and was handled as described on the privacy page.</p>

  return (
    <form className="enquiry stack" onSubmit={submit}>
      <h2>{kind === 'trial' ? 'Request a trial' : 'Enquire'}</h2>
      {subject && <p className="small muted">About: {subject}</p>}
      <div><label htmlFor="e-name">Name</label><input id="e-name" name="name" type="text" required maxLength={100} autoComplete="name" /></div>
      <div><label htmlFor="e-email">Email</label><input id="e-email" name="email" type="email" required maxLength={200} autoComplete="email" /></div>
      <div><label htmlFor="e-msg">Anything we should know (optional)</label><textarea id="e-msg" name="message" maxLength={2000} /></div>
      <div className="visually-hidden" aria-hidden="true"><label htmlFor="e-web">Leave empty</label><input id="e-web" name="website" tabIndex={-1} autoComplete="off" /></div>
      {error && <p className="notice" role="alert">{error}</p>}
      {state === 'offline' && (
        <p className="notice" role="alert">
          Our form is not answering right now. You can send the same thing by email:{' '}
          <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject || 'Enquiry')}`}>{CONTACT_EMAIL}</a>
        </p>
      )}
      <button type="submit" className="btn-primary" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : cta}</button>
      <p className="small muted">We store your name, email and message only to answer you, and delete them after 90 days.</p>
    </form>
  )
}
