// One slider per axis the font actually has. Uncontrolled on purpose: while it
// moves it writes a CSS custom property and the number box, and nothing in
// React re-renders. React hears about it on release (onCommit).
import { useEffect, useRef } from 'react'
import { clamp } from './scale.js'

export default function AxisSlider({ axis, value, instances, snap, onLive, onCommit, idPrefix = 'ax' }) {
  const range = useRef(null)
  const box = useRef(null)
  const span = axis.max - axis.min
  const step = span <= 50 ? 0.1 : 1
  const defPos = ((axis.default - axis.min) / span) * 100
  const named = [...new Set(instances.map((i) => i.coords[axis.tag]))].filter((v) => v !== undefined).sort((a, b) => a - b)
  const id = `${idPrefix}-${axis.tag}`

  const live = (v, from) => {
    const n = clamp(Number(v), axis.min, axis.max)
    if (from !== 'range' && range.current) range.current.value = n
    if (from !== 'box' && box.current) box.current.value = +n.toFixed(1)
    range.current?.setAttribute('aria-valuetext', `${axis.name} ${+n.toFixed(1)}`)
    onLive(axis.tag, n)
    return n
  }
  const commit = (v) => {
    let n = clamp(Number(v), axis.min, axis.max)
    if (snap && named.length) n = named.reduce((best, x) => (Math.abs(x - n) < Math.abs(best - n) ? x : best), named[0])
    live(n)
    onCommit(axis.tag, n)
  }

  // React's onChange on a range fires on every input event; the native
  // 'change' event fires on release (pointer up, or each key press).
  const commitRef = useRef(commit)
  commitRef.current = commit
  useEffect(() => {
    const el = range.current
    const h = () => commitRef.current(el.value)
    el.addEventListener('change', h)
    return () => el.removeEventListener('change', h)
  }, [])

  return (
    <div className="ctl axis">
      <div className="ctl-head">
        <label htmlFor={id}>
          {axis.name} <span className="tag">{axis.tag}{axis.registered ? '' : ' · custom axis'}</span>
        </label>
        <input
          ref={box}
          className="num"
          type="number"
          aria-label={`${axis.name} value`}
          min={axis.min} max={axis.max} step={step}
          defaultValue={+value.toFixed(1)}
          onInput={(e) => e.currentTarget.value !== '' && live(e.currentTarget.value, 'box')}
          onBlur={(e) => commit(e.currentTarget.value)}
          onKeyDown={(e) => e.key === 'Enter' && commit(e.currentTarget.value)}
        />
      </div>
      <div className="track" style={{ '--def': `${defPos}%` }}>
        <input
          ref={range}
          id={id}
          type="range"
          min={axis.min} max={axis.max} step={step}
          defaultValue={value}
          aria-valuetext={`${axis.name} ${value}`}
          onInput={(e) => live(e.currentTarget.value, 'range')}
        />
        <span className="def-mark" aria-hidden="true" />
      </div>
      <div className="ctl-foot">
        <span className="muted">{axis.min}</span>
        <button type="button" className="link-btn" onClick={() => commit(axis.default)}>
          Default {axis.default}
        </button>
        <span className="muted">{axis.max}</span>
      </div>
    </div>
  )
}
