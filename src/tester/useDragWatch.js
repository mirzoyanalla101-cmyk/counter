// Watches frame times while a slider is being dragged. If the browser cannot
// keep up (three frames over 25ms in a row), the stage switches to "lite":
// it is cropped to one screen so fewer glyphs are rasterised per frame. That
// trades preview completeness for smoothness, and says so on screen. Released
// controls always restore the full preview.
import { useEffect, useState } from 'react'

export default function useDragWatch(stageRef) {
  const [lite, setLite] = useState(false)
  useEffect(() => {
    let dragging = false, last = 0, slow = 0, raf = 0
    const loop = (t) => {
      if (!dragging) return
      if (last && t - last > 25) slow++
      else slow = 0
      if (slow >= 3) setLite(true)
      last = t
      raf = requestAnimationFrame(loop)
    }
    const down = (e) => {
      if (e.target instanceof HTMLInputElement && e.target.type === 'range') {
        dragging = true; last = 0; slow = 0
        raf = requestAnimationFrame(loop)
      }
    }
    const up = () => {
      if (!dragging) return
      dragging = false
      cancelAnimationFrame(raf)
      setLite(false)
    }
    document.addEventListener('pointerdown', down, { passive: true })
    document.addEventListener('pointerup', up, { passive: true })
    document.addEventListener('pointercancel', up, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('pointerup', up)
      document.removeEventListener('pointercancel', up)
    }
  }, [stageRef])
  return lite
}
