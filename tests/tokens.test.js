// No hex colours outside tokens.css (and the generated fonts.css has none).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../src/', import.meta.url).pathname
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))

test('no hex colours in components, pages or styles other than tokens.css', () => {
  const offenders = walk(root)
    .filter((f) => /\.(jsx?|css)$/.test(f) && !f.endsWith('tokens.css'))
    .filter((f) => /#[0-9a-fA-F]{3,8}\b(?![\w-])/.test(readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/&#\d+;/g, '')))
  assert.deepEqual(offenders, [])
})

test('every source file stays under ~150 lines', () => {
  const long = walk(root).filter((f) => /\.(jsx?|css)$/.test(f) && !f.endsWith('fonts.css'))
    .map((f) => [f.replace(root, ''), readFileSync(f, 'utf8').split('\n').length]).filter(([, n]) => n > 165)
  assert.deepEqual(long, [])
})
