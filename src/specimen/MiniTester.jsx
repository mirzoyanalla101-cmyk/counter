// The tester embedded in a specimen: one editable line, size, and every axis
// of this face. Same hot-path rules as the full tester (CSS variables, no
// React state while dragging). "Open in the tester" carries the setting over.
import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Editable from '../tester/Editable.jsx'
import AxisSlider from '../tester/AxisSlider.jsx'
import RangeControl from '../tester/RangeControl.jsx'
import { posToSize, sizeToPos, SIZE_STEPS, SIZE_MIN, SIZE_MAX } from '../tester/scale.js'
import { initialState, pack } from '../tester/state.js'
import { announce } from '../lib/announce.js'

export default function MiniTester({ fam }) {
  const S = useRef({ ...initialState(fam.slug), text: 'Type your client’s name', size: 56 })
  const box = useRef(null)
  const nav = useNavigate()
  const set = (k, v) => box.current?.style.setProperty(k, v)
  const fvs = fam.meta.axes.map((a) => `"${a.tag}" var(--m-${a.tag})`).join(', ')
  const vars = { '--size': `${S.current.size}px`, ...Object.fromEntries(Object.entries(S.current.axes).map(([k, v]) => [`--m-${k}`, v])) }

  return (
    <div className="mini">
      <div ref={box} className="mini-stage" style={vars}>
        <Editable
          className="sample mini-sample"
          style={{ fontFamily: fam.css, fontVariationSettings: fvs, lineHeight: 1.1 }}
          label={`Try ${fam.name}: editable sample text`}
          text={S.current.text}
          onText={(t) => { S.current.text = t }}
        />
      </div>
      <div className="mini-controls">
        <RangeControl id={`m-size-${fam.slug}`} label="Size" unit=" px" value={S.current.size} min={0} max={SIZE_STEPS}
          toValue={posToSize} toPos={sizeToPos} boxMin={SIZE_MIN} boxMax={SIZE_MAX} keyStep={1}
          onLive={(v) => { S.current.size = v; set('--size', `${v}px`) }}
          onCommit={(v) => announce(`Size ${v} pixels`)} />
        {fam.meta.axes.map((a) => (
          <AxisSlider key={a.tag} idPrefix={`m-${fam.slug}`} axis={a} value={S.current.axes[a.tag]} instances={fam.meta.instances}
            onLive={(t, v) => { S.current.axes[t] = v; set(`--m-${t}`, v) }}
            onCommit={(t, v) => announce(`${a.name} ${v}`)} />
        ))}
        <button type="button" className="btn-primary" onClick={() => nav(`/tester?s=${pack(S.current)}`)}>
          Open in the full tester
        </button>
      </div>
    </div>
  )
}
