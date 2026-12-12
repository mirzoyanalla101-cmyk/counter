import { test } from 'node:test'
import assert from 'node:assert/strict'
import { posToSize, sizeToPos, autoLeading, SIZE_MIN, SIZE_MAX, SIZE_STEPS } from '../src/tester/scale.js'
import { quote, tierFor } from '../src/lib/pricing.js'
import { featureStyle, toggleFeature } from '../src/tester/features.js'

test('size slider is logarithmic and spans 8-300', () => {
  assert.equal(posToSize(0), SIZE_MIN)
  assert.equal(posToSize(SIZE_STEPS), SIZE_MAX)
  // half the travel lands near the geometric mean (~49px), not at 154px
  assert.ok(posToSize(SIZE_STEPS / 2) > 45 && posToSize(SIZE_STEPS / 2) < 52)
  // the 8-24px range gets about 30% of the travel, not the 5% a linear slider gives it
  assert.ok(sizeToPos(24) / SIZE_STEPS > 0.28)
  for (const px of [8, 12, 16, 72, 300]) assert.ok(Math.abs(posToSize(sizeToPos(px)) - px) <= 1)
})

test('default leading tightens as size grows', () => {
  assert.ok(autoLeading(8) > 1.5 && autoLeading(300) < 1.05)
  assert.ok(autoLeading(16) > autoLeading(72))
})

test('licence test case: web, 200,000 visitors', () => {
  const fam = { name: 'Tramo', basePrice: 180 }
  const q = quote(fam, 'web', 200000)
  assert.equal(q.price, 360)
  assert.match(q.summary, /250,000 visitors a month/)
  assert.equal(tierFor('desktop', 101), null)
  assert.equal(quote(fam, 'desktop', 500).price, null)
})

test('features map to the right CSS properties', () => {
  const s = featureStyle(['liga', 'tnum', 'onum', 'ss01', 'c2sc'])
  assert.equal(s.fontVariantNumeric, 'oldstyle-nums tabular-nums')
  assert.equal(s.fontVariantCaps, 'all-small-caps')
  assert.equal(s.fontFeatureSettings, '"ss01" 1')
  assert.equal(featureStyle([]).fontVariantLigatures, 'no-common-ligatures')
  assert.deepEqual(toggleFeature(['tnum'], 'pnum'), ['pnum'])
})
