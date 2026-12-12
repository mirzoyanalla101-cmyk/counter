// The type tester. Two kinds of state, kept apart on purpose:
//  - continuous (size, leading, tracking, axes) lives in a ref and in CSS
//    custom properties on the stage; dragging touches no React state at all;
//  - discrete (face, features, alignment, measure, view, comparison) is React
//    state, because changing it legitimately changes what is rendered.
// Both are written to the URL on release, so any setting can be sent as a link.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { families, getFamily } from '../lib/families.js'
import { initialState, unpack, pack, leadingFor, axesFor, defaultAxes } from './state.js'
import { defaultFeatures } from './features.js'
import TesterControls from './TesterControls.jsx'
import Stage from './Stage.jsx'
import useDragWatch from './useDragWatch.js'

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect

export default function Tester({ initialFace = 'tramo' }) {
  const S = useRef(initialState(initialFace))
  const [d, setD] = useState(() => ({ ...S.current }))
  const [version, setVersion] = useState(0)
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const stage = useRef(null)
  const panes = [useRef(null), useRef(null)]
  const timer = useRef(0)
  const lite = useDragWatch(stage)
  const fam = getFamily(d.face)
  const fam2 = d.compare ? getFamily(d.compare) : null

  const setVar = (k, v) => stage.current?.style.setProperty(k, v)
  const writeVars = () => {
    const s = S.current
    setVar('--size', `${s.size}px`)
    setVar('--lh', leadingFor(s))
    setVar('--track', s.tracking)
    for (const [t, v] of Object.entries(s.axes)) setVar(`--ax-${t}`, v)
    if (fam2) for (const [t, v] of Object.entries(axesFor(fam2, s.axes))) setVar(`--ax2-${t}`, v)
  }
  const save = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      history.replaceState(history.state, '', `${location.pathname}?s=${pack(S.current)}`)
    }, 250)
  }
  const update = (patch) => { Object.assign(S.current, patch); setD((p) => ({ ...p, ...patch })); save() }

  // Read a shared setting from the URL after hydration (the prerendered HTML is the default).
  useEffect(() => {
    const p = new URLSearchParams(location.search).get('s')
    const state = p && unpack(p)
    if (!state) {
      // A phone gets a smaller starting size: 72px of sentence is three words a line.
      if (window.innerWidth < 600) { S.current.size = 40; writeVars(); setVersion((v) => v + 1) }
      return
    }
    S.current = state
    setD({ ...state })
    setVersion((v) => v + 1)
    panes.forEach((r) => r.current?.setText(state.text))
  }, [])
  useIso(writeVars, [d.face, d.compare, version])

  const live = {
    size: (v) => { S.current.size = v; setVar('--size', `${v}px`); if (S.current.leading == null) setVar('--lh', leadingFor(S.current)) },
    leading: (v) => { S.current.leading = v; setVar('--lh', v) },
    tracking: (v) => { S.current.tracking = v; setVar('--track', v) },
    axis: (t, v) => {
      S.current.axes[t] = v
      setVar(`--ax-${t}`, v)
      if (fam2?.meta.axes.some((a) => a.tag === t)) setVar(`--ax2-${t}`, axesFor(fam2, S.current.axes)[t])
    },
  }
  const commit = {
    size: (v) => { live.size(v); save() },
    tracking: (v) => { live.tracking(v); save() },
    axis: (t, v) => { live.axis(t, v); save() },
    leading: (v) => { S.current.leading = v; setD((p) => ({ ...p, leading: v })); writeVars(); save() },
    instance: (coords) => { S.current.axes = { ...S.current.axes, ...coords }; writeVars(); setVersion((x) => x + 1); save() },
  }
  const discrete = {
    ...d,
    setAlign: (align) => update({ align }),
    setMeasure: (measure) => update({ measure }),
    setInvert: (invert) => update({ invert }),
    setItalic: (italic) => update({ italic }),
    setFeatures: (features) => update({ features }),
    setCompare: (compare) => update({ compare }),
  }
  const setFace = (slug) => {
    const nf = getFamily(slug)
    const keep = S.current.features.filter((t) => t in nf.meta.features)
    update({
      face: slug,
      compare: S.current.compare === slug ? null : S.current.compare,
      axes: axesFor(nf, S.current.axes),
      features: keep.length ? keep : defaultFeatures(nf.meta),
    })
    setVersion((v) => v + 1)
  }
  const onText = (i) => (t) => { S.current.text = t; panes[1 - i].current?.setText(t); save() }
  const share = async () => {
    clearTimeout(timer.current)
    history.replaceState(history.state, '', `${location.pathname}?s=${pack(S.current)}`)
    try { await navigator.clipboard.writeText(location.href); setCopied(true) } catch { setCopied('fail') }
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="tester" data-invert={d.invert}>
      <div className="tester-bar">
        <div className="faces" role="radiogroup" aria-label="Typeface">
          {families.map((f) => (
            <button key={f.slug} type="button" role="radio" aria-checked={f.slug === d.face} onClick={() => setFace(f.slug)}>{f.name}</button>
          ))}
        </div>
        <button type="button" onClick={share}>{copied === true ? 'Link copied' : copied === 'fail' ? 'Copy the address bar' : 'Copy link to this setting'}</button>
      </div>
      <div className="tester-body">
        <div ref={stage} className={`stage${fam2 ? ' compare' : ''}`} data-lite={lite} style={{ '--size': `${S.current.size}px`, '--lh': leadingFor(S.current), '--track': S.current.tracking, ...Object.fromEntries(Object.entries(S.current.axes).map(([k, v]) => [`--ax-${k}`, v])) }}>
          <Stage ref={panes[0]} fam={fam} prefix="ax" d={d} text={S.current.text} onText={onText(0)} autoFocus onEscape={() => document.getElementById('t-size')?.focus()} />
          {fam2 && <Stage ref={panes[1]} fam={fam2} prefix="ax2" d={d} text={S.current.text} onText={onText(1)} />}
          {lite && <p className="lite-note">Preview cropped while you drag, to keep it smooth. Release to see everything.</p>}
        </div>
        <TesterControls key={`${d.face}-${version}`} fam={fam} s={S.current} d={discrete} live={live} commit={commit} open={open} setOpen={setOpen} />
      </div>
    </div>
  )
}

export { defaultAxes }
