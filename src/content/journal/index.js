import small from './small-end.js'
import { width, savings, figures, placeholders } from './short.js'

const words = (s) => s.split(/\s+/).filter(Boolean).length

export const pieces = [small, placeholders, width, savings, figures]
  .map((p) => ({ ...p, words: words(p.body), readMinutes: Math.max(1, Math.round(words(p.body) / 230)) }))
  .sort((a, b) => b.date.localeCompare(a.date))

export const getPiece = (slug) => pieces.find((p) => p.slug === slug) || null
