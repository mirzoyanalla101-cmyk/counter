// One polite live region for the whole site. Tester controls call announce()
// on release, never on every pixel of a drag.
let region = null
let timer = 0

export function announce(message) {
  if (typeof document === 'undefined') return
  if (!region) region = document.getElementById('announcer')
  if (!region) return
  clearTimeout(timer)
  region.textContent = ''
  // a fresh text node after a tick is reliably re-read by screen readers
  timer = setTimeout(() => { region.textContent = message }, 60)
}
