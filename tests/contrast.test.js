// Contrast, tested in code (DESIGN.md, the standard): 4.5:1 for text, 3:1 for
// large text and for the boundaries of interactive controls. Reads the real
// tokens.css, so a colour change that breaks a pair fails `npm test`.
// Contrast is necessary, not sufficient: a hairline weight at 12px can pass
// this and still be unreadable. That part is checked by looking (DESIGN.md).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
const tok = Object.fromEntries([...css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]))

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
export const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

const TEXT = [
  ['ink', 'paper'], ['ink', 'paper-2'], ['ink-2', 'paper'], ['ink-2', 'paper-2'],
  ['accent', 'paper'], ['accent', 'paper-2'], ['on-accent', 'accent'],
  ['paper', 'ink'], ['inv-ink', 'inv-paper'], ['inv-ink-2', 'inv-paper'], ['inv-accent', 'inv-paper'],
  ['ink', 'select'], ['inv-ink', 'inv-select'],
]
const BOUNDARY = [['rule', 'paper'], ['rule', 'paper-2'], ['accent', 'paper']]

for (const [fg, bg] of TEXT) {
  test(`text ${fg} on ${bg} >= 4.5`, () => {
    assert.ok(tok[fg] && tok[bg], `missing token ${fg} or ${bg}`)
    const r = ratio(tok[fg], tok[bg])
    assert.ok(r >= 4.5, `${fg} on ${bg} is ${r.toFixed(2)}:1`)
  })
}
for (const [fg, bg] of BOUNDARY) {
  test(`control boundary ${fg} on ${bg} >= 3`, () => {
    const r = ratio(tok[fg], tok[bg])
    assert.ok(r >= 3, `${fg} on ${bg} is ${r.toFixed(2)}:1`)
  })
}
