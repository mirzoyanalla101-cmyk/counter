// The one orchestrated moment (MOTION.md 6.1): when a specimen opens and its
// font has arrived, the big word moves once through the full range of the
// face's most telling axis and comes to rest. Two and a half seconds, once.
// With reduced motion it is two static states side by side, which makes the
// same point. The word is sized from its widest state (measured from the font
// at build time), so the sweep never changes the layout.
import { useEffect, useRef, useState } from 'react'
import { animate, easeInOut, reducedMotion } from '../lib/motion.js'
import { useFontStatus } from '../lib/fonts.js'

const DURATION = 2400

export default function BigWord({ fam }) {
  const word = useRef(null)
  const readout = useRef(null)
  const [reduced, setReduced] = useState(false)
  const [runs, setRuns] = useState(0)
  const status = useFontStatus(fam)
  const axis = fam.meta.axes.find((a) => a.tag === fam.animateAxis)
  const rest = { ...Object.fromEntries(fam.meta.axes.map((a) => [a.tag, a.default])), ...fam.display }
  const fvs = (sweep) => fam.meta.axes.map((a) => `"${a.tag}" ${a.tag === axis.tag ? sweep : rest[a.tag]}`).join(', ')

  useEffect(() => setReduced(reducedMotion()), [])

  useEffect(() => {
    if (status !== 'ready' || reduced || !word.current) return
    const el = word.current
    const r = rest[axis.tag]
    // rest -> min -> max -> rest; the middle leg is the long one.
    const legs = [[r, axis.min, 0.25], [axis.min, axis.max, 0.5], [axis.max, r, 0.25]]
    let start = 0
    const delay = runs === 0 ? 350 : 0
    const stop = animate((now) => {
      if (!start) start = now + delay
      const t = Math.min(1, Math.max(0, (now - start) / DURATION))
      let acc = 0, v = r
      for (const [a, b, share] of legs) {
        if (t <= acc + share) { v = a + (b - a) * easeInOut((t - acc) / share); break }
        acc += share
        v = b
      }
      el.style.setProperty('--sweep', v.toFixed(1))
      if (readout.current) readout.current.textContent = `${axis.name} ${Math.round(v)}`
      return t < 1
    })
    return stop
  }, [status, reduced, runs])

  const widest = fam.namePath.word.widest
  const sizeVar = { '--widest': widest }

  if (reduced) {
    return (
      <div className="bigword-pair" style={{ ...sizeVar, '--widest': widest * 2.1 }}>
        {[axis.min, axis.max].map((v) => (
          <figure key={v}>
            <p className="bigword" style={{ fontFamily: fam.css, fontVariationSettings: fvs(v) }} lang="es">{fam.bigWord}</p>
            <figcaption>{axis.name} {v}</figcaption>
          </figure>
        ))}
      </div>
    )
  }

  return (
    <figure className="bigword-wrap" style={sizeVar} data-font={status}>
      <p
        ref={word}
        className="bigword"
        lang="es"
        style={{ fontFamily: fam.css, fontVariationSettings: fvs('var(--sweep)'), '--sweep': rest[axis.tag] }}
      >
        {fam.bigWord}
      </p>
      <figcaption className="bigword-cap">
        <span ref={readout} className="tnum" aria-hidden="true">{status === 'loading' ? `Loading ${fam.name}…` : `${axis.name} ${rest[axis.tag]}`}</span>
        <span className="visually-hidden">{fam.bigWord}, set in {fam.name}. Range of the {axis.name.toLowerCase()} axis: {axis.min} to {axis.max}.</span>
        <button type="button" className="link-btn" onClick={() => setRuns((n) => n + 1)} disabled={status !== 'ready'}>
          Replay<span className="visually-hidden"> the {axis.name.toLowerCase()} range</span>
        </button>
      </figcaption>
    </figure>
  )
}
