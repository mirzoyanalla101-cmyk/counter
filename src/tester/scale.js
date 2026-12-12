// The size slider is logarithmic: equal travel = equal ratio. A linear 8-300
// slider spends 70% of its travel above 96px, where a step of 3px is invisible,
// and crams 8-20px - where text faces are actually judged - into 4%.
export const SIZE_MIN = 8
export const SIZE_MAX = 300
export const SIZE_STEPS = 1000

const ratio = Math.log(SIZE_MAX / SIZE_MIN)

export const posToSize = (pos) => {
  const px = SIZE_MIN * Math.exp((pos / SIZE_STEPS) * ratio)
  return px < 24 ? Math.round(px * 2) / 2 : Math.round(px)
}
export const sizeToPos = (px) =>
  Math.round((Math.log(Math.min(SIZE_MAX, Math.max(SIZE_MIN, px)) / SIZE_MIN) / ratio) * SIZE_STEPS)

// Default leading follows size: 8px text wants ~1.6, a 300px line wants ~1.0.
// Interpolated on the same log scale as the slider, so it changes evenly as you drag.
export const autoLeading = (px) => {
  const t = Math.log(Math.min(SIZE_MAX, Math.max(SIZE_MIN, px)) / SIZE_MIN) / ratio
  return Math.round((1.6 - 0.62 * Math.pow(t, 0.8)) * 100) / 100
}

// Tracking in thousandths of an em, the unit type designers use.
export const TRACK_MIN = -80
export const TRACK_MAX = 200

export const MEASURES = [
  { id: 'full', label: 'Full width', ch: null },
  { id: '45', label: '45 characters', ch: 45 },
  { id: '66', label: '66 characters', ch: 66 },
  { id: '80', label: '80 characters', ch: 80 },
]

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
