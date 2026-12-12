// The motion engine (MOTION.md). One requestAnimationFrame loop with a registry
// that empties itself, one passive scroll listener, and cached measurements
// that are refreshed after fonts load - on this site fonts are the content and
// they arrive late, so anything measured before document.fonts.ready is wrong.

const tasks = new Set()
let frame = 0

function tick(now) {
  for (const task of tasks) {
    if (task(now) === false) tasks.delete(task)
  }
  frame = tasks.size ? requestAnimationFrame(tick) : 0
}

/** Run fn(now) every frame until it returns false. Returns a cancel function. */
export function animate(fn) {
  tasks.add(fn)
  if (!frame) frame = requestAnimationFrame(tick)
  return () => tasks.delete(fn)
}

export const activeTasks = () => tasks.size

// Scroll: a single passive listener fanning out to subscribers, read in rAF.
const scrollSubs = new Set()
let scrollQueued = false
function onScroll() {
  if (scrollQueued) return
  scrollQueued = true
  animate(() => {
    scrollQueued = false
    const y = window.scrollY
    scrollSubs.forEach((fn) => fn(y))
    return false
  })
}
export function onScrollY(fn) {
  if (!scrollSubs.size) window.addEventListener('scroll', onScroll, { passive: true })
  scrollSubs.add(fn)
  return () => {
    scrollSubs.delete(fn)
    if (!scrollSubs.size) window.removeEventListener('scroll', onScroll)
  }
}

// Measurements: cached, invalidated on resize and when fonts finish loading.
const measured = new WeakMap()
let generation = 0
if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => { generation++ }, { passive: true })
  document.fonts?.addEventListener?.('loadingdone', () => { generation++ })
}
export function measure(el) {
  const hit = measured.get(el)
  if (hit && hit.generation === generation) return hit.rect
  const rect = el.getBoundingClientRect()
  measured.set(el, { rect, generation })
  return rect
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Easing for the one orchestrated moment: slow in, slow out, no overshoot -
// an axis that overshoots its range would show instances that do not exist.
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
