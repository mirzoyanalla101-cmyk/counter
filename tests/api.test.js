import { test } from 'node:test'
import assert from 'node:assert/strict'
import enquiry from '../api/enquiry.js'
import newsletter from '../api/newsletter.js'

const call = async (handler, body, ip = '1.1.1.1', method = 'POST') => {
  const res = { statusCode: 0, headers: {}, setHeader(k, v) { this.headers[k] = v }, end(b) { this.body = JSON.parse(b) } }
  await handler({ method, body, headers: { 'x-forwarded-for': ip } }, res)
  return res
}

test('enquiry validates, accepts and rate-limits', async () => {
  assert.equal((await call(enquiry, { name: '', email: 'a@b.co' }, '2.2.2.2')).statusCode, 422)
  assert.equal((await call(enquiry, { name: 'Ana', email: 'nope' }, '2.2.2.2')).statusCode, 422)
  assert.equal((await call(enquiry, { name: 'Ana', email: 'ana@example.com', kind: 'licence' }, '3.3.3.3')).statusCode, 202)
  assert.equal((await call(enquiry, {}, '4.4.4.4', 'GET')).statusCode, 405)
  let last
  for (let i = 0; i < 7; i++) last = await call(enquiry, { name: 'x', email: 'x@example.com' }, '9.9.9.9')
  assert.equal(last.statusCode, 429)
})

test('honeypot is silently accepted', async () => {
  assert.equal((await call(enquiry, { name: 'bot', email: 'b@b.co', website: 'spam' }, '5.5.5.5')).statusCode, 200)
})

test('newsletter stores only a valid address', async () => {
  assert.equal((await call(newsletter, { email: 'bad' }, '6.6.6.6')).statusCode, 422)
  assert.equal((await call(newsletter, { email: 'ok@example.com' }, '7.7.7.7')).statusCode, 202)
})
