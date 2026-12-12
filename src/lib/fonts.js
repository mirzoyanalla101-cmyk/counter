// Font loading. The specimen faces are declared in fonts.css (so they work with
// JavaScript off and download only when used); this module waits for them,
// reports failure, and builds the large "Full" faces on demand with FontFace.
import { useEffect, useState } from 'react'
import sizes from '../data/sizes.json'

const TIMEOUT = 10000
const cache = new Map()

const withTimeout = (p, ms) =>
  Promise.race([p, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))])

const range = (axes, tag, unit = '') => {
  const a = axes.find((x) => x.tag === tag)
  return a ? `${a.min}${unit} ${a.max}${unit}` : undefined
}

/** Wait for a CSS-declared face. Resolves 'ready' or 'failed'; never rejects. */
export function loadFace(fam, style = 'normal') {
  const key = `${fam.slug}:${style}`
  if (!cache.has(key)) {
    const spec = `${style} 400 32px "${fam.name}"`
    const p = withTimeout(document.fonts.load(spec, fam.bigWord), TIMEOUT)
      .then((faces) => (faces.length ? 'ready' : 'failed'))
      .catch(() => 'failed')
    cache.set(key, p)
  }
  return cache.get(key)
}

/** Build and load the every-glyph version of a face, under its own family name. */
export function loadFull(fam) {
  const key = `${fam.slug}:full`
  if (!cache.has(key)) {
    const face = new FontFace(`${fam.name} Full`, `url(/fonts/v1/${fam.slug}/${fam.slug}-full.woff2) format("woff2")`, {
      weight: range(fam.meta.axes, 'wght'),
      stretch: range(fam.meta.axes, 'wdth', '%'),
      display: 'swap',
    })
    const p = withTimeout(face.load(), TIMEOUT * 2)
      .then((loaded) => { document.fonts.add(loaded); return 'ready' })
      .catch(() => 'failed')
    cache.set(key, p)
  }
  return cache.get(key)
}

export const fullFamily = (fam) => `"${fam.name} Full", var(--face-${fam.slug})`

/**
 * 'idle' during prerender (so the HTML never ships a loading state that would
 * stick with JavaScript off), then 'loading' -> 'ready' | 'failed'.
 */
export function useFontStatus(fam, { full = false, style = 'normal' } = {}) {
  const [status, setStatus] = useState('idle')
  useEffect(() => {
    if (!fam) return
    let live = true
    const already = !full && document.fonts.check(`${style} 400 32px "${fam.name}"`, fam.bigWord) &&
      [...document.fonts].some((f) => f.family.replace(/"/g, '') === fam.name && f.status === 'loaded')
    if (already) { setStatus('ready'); return }
    setStatus('loading')
    ;(full ? loadFull(fam) : loadFace(fam, style)).then((s) => live && setStatus(s))
    return () => { live = false }
  }, [fam?.slug, full, style])
  return status
}

export const fileSize = (fam, which = 'text') => sizes[fam.slug]?.[which] ?? null
