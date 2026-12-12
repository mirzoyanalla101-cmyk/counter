// A slider + exact-value box for size, leading and tracking. The slider can be
// on a different scale from the value (size is logarithmic), so it takes
// toValue/toPos. Like AxisSlider it is uncontrolled: live updates go straight
// to CSS through onLive, and onCommit fires on release.
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

const RangeControl = forwardRef(function RangeControl(
  { id, label, unit = '', value, min, max, step = 1, toValue = (p) => p, toPos = (v) => v,
    boxMin, boxMax, boxStep, keyStep, onLive, onCommit, children, className = '' }, ref) {
  const range = useRef(null)
  const box = useRef(null)

  const show = (v, from) => {
    if (from !== 'range' && range.current) range.current.value = toPos(v)
    if (from !== 'box' && box.current) box.current.value = v
    range.current?.setAttribute('aria-valuetext', `${v}${unit}`)
  }
  useImperativeHandle(ref, () => ({ set: (v) => show(v) }))

  const commitRef = useRef(null)
  commitRef.current = (v) => { show(v); onCommit(v) }
  useEffect(() => {
    const el = range.current
    const h = () => commitRef.current(toValue(Number(el.value)))
    el.addEventListener('change', h)
    return () => el.removeEventListener('change', h)
  }, [])

  const fromBox = (raw) => {
    const n = Math.min(boxMax ?? max, Math.max(boxMin ?? min, Number(raw)))
    return Number.isFinite(n) ? n : value
  }

  return (
    <div className={`ctl ${className}`}>
      <div className="ctl-head">
        <label htmlFor={id}>{label}</label>
        <span className="num-wrap">
          <input
            ref={box}
            className="num"
            type="number"
            aria-label={`${label} value${unit ? ` in ${unit.trim()}` : ''}`}
            min={boxMin ?? min} max={boxMax ?? max} step={boxStep ?? step}
            defaultValue={value}
            onInput={(e) => { if (e.currentTarget.value !== '') { const v = fromBox(e.currentTarget.value); show(v, 'box'); onLive(v) } }}
            onBlur={(e) => commitRef.current(fromBox(e.currentTarget.value))}
            onKeyDown={(e) => e.key === 'Enter' && commitRef.current(fromBox(e.currentTarget.value))}
          />
          {unit && <span className="unit" aria-hidden="true">{unit.trim()}</span>}
        </span>
      </div>
      <input
        ref={range}
        id={id}
        type="range"
        min={min} max={max} step={step}
        defaultValue={toPos(value)}
        aria-valuetext={`${value}${unit}`}
        onInput={(e) => { const v = toValue(Number(e.currentTarget.value)); show(v, 'range'); onLive(v) }}
        onKeyDown={keyStep ? (e) => {
          // On a non-linear slider one native step is not one unit. Arrow keys
          // step by exactly one unit of the value (Shift: ten); Page keys keep
          // the native coarse step.
          const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
          if (!dir) return
          e.preventDefault()
          const cur = Number(box.current?.value) || value
          const v = Math.min(boxMax ?? max, Math.max(boxMin ?? min, cur + dir * keyStep * (e.shiftKey ? 10 : 1)))
          show(v); onLive(v); commitRef.current(v)
        } : undefined}
      />
      {children}
    </div>
  )
})

export default RangeControl
