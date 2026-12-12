// The tester's controls. On a phone only the first group (size and the face's
// main axis) is on screen; the rest sit behind "All controls" - a decision,
// not an overflow (IA.md 1.3, tester notes).
import { useRef, useState } from 'react'
import { families } from '../lib/families.js'
import RangeControl from './RangeControl.jsx'
import AxisSlider from './AxisSlider.jsx'
import FeatureDemo from './FeatureDemo.jsx'
import { availableFeatures, toggleFeature } from './features.js'
import { posToSize, sizeToPos, SIZE_STEPS, SIZE_MIN, SIZE_MAX, TRACK_MIN, TRACK_MAX, MEASURES, autoLeading } from './scale.js'
import { announce } from '../lib/announce.js'

const ALIGNS = [['left', 'Left'], ['center', 'Centre'], ['right', 'Right'], ['justify', 'Justify']]

export default function TesterControls({ fam, s, d, live, commit, open, setOpen }) {
  const [snap, setSnap] = useState(false)
  const lead = useRef(null)
  const axes = [...fam.meta.axes].sort((a, b) => (a.tag === fam.animateAxis ? -1 : b.tag === fam.animateAxis ? 1 : 0))
  const feats = availableFeatures(fam.meta)
  const fvs = fam.meta.axes.map((a) => `"${a.tag}" ${a.tag === 'wght' ? Math.max(a.min, 400) : a.default}`).join(', ')

  const sizeLive = (v) => { live.size(v); if (s.leading == null) lead.current?.set(autoLeading(v)) }

  return (
    <div className="controls" data-open={open} id="tester-controls">
      <div className="ess">
        <RangeControl id="t-size" label="Size" unit=" px" value={s.size} min={0} max={SIZE_STEPS} step={1}
          toValue={posToSize} toPos={sizeToPos} boxMin={SIZE_MIN} boxMax={SIZE_MAX} boxStep={1} keyStep={1}
          onLive={sizeLive} onCommit={(v) => { commit.size(v); announce(`Size ${v} pixels`) }} />
        {axes.slice(0, 1).map((a) => (
          <AxisSlider key={a.tag} axis={a} value={s.axes[a.tag]} instances={fam.meta.instances} snap={snap}
            onLive={live.axis} onCommit={(t, v) => { commit.axis(t, v); announce(`${a.name} ${v}`) }} />
        ))}
        <button type="button" className="more-btn" aria-expanded={open} aria-controls="tester-more" onClick={() => setOpen(!open)}>
          {open ? 'Fewer controls' : 'All controls'}
        </button>
      </div>

      <div className="more" id="tester-more">
        {axes.slice(1).map((a) => (
          <AxisSlider key={a.tag} axis={a} value={s.axes[a.tag]} instances={fam.meta.instances} snap={snap}
            onLive={live.axis} onCommit={(t, v) => { commit.axis(t, v); announce(`${a.name} ${v}`) }} />
        ))}

        <div className="ctl">
          <label htmlFor="t-inst">Named instance</label>
          <select id="t-inst" value="" onChange={(e) => {
            const inst = fam.meta.instances[+e.target.value]
            if (inst) { commit.instance(inst.coords); announce(`${inst.name}`) }
          }}>
            <option value="">Choose one the designer drew…</option>
            {fam.meta.instances.map((i, k) => <option key={k} value={k}>{i.name}</option>)}
          </select>
          <label className="check"><input type="checkbox" checked={snap} onChange={(e) => setSnap(e.target.checked)} /> Snap sliders to named instances</label>
        </div>

        <RangeControl ref={lead} id="t-lead" label={s.leading == null ? 'Line height (follows size)' : 'Line height'}
          value={s.leading ?? autoLeading(s.size)} min={0.6} max={2.5} step={0.01}
          onLive={live.leading} onCommit={(v) => { commit.leading(v); announce(`Line height ${v}`) }}>
          {s.leading != null && <button type="button" className="link-btn" onClick={() => commit.leading(null)}>Back to automatic</button>}
        </RangeControl>

        <RangeControl id="t-track" label="Letter spacing" unit=" /1000 em" value={s.tracking} min={TRACK_MIN} max={TRACK_MAX} step={1}
          onLive={live.tracking} onCommit={(v) => { commit.tracking(v); announce(`Letter spacing ${v} thousandths`) }} />

        <fieldset className="ctl">
          <legend>Alignment</legend>
          <div className="seg">
            {ALIGNS.map(([v, l]) => (
              <button key={v} type="button" aria-pressed={d.align === v} onClick={() => { d.setAlign(v); announce(`Aligned ${l}`) }}>{l}</button>
            ))}
          </div>
        </fieldset>

        <div className="ctl">
          <label htmlFor="t-measure">Column width</label>
          <select id="t-measure" value={d.measure} onChange={(e) => d.setMeasure(e.target.value)}>
            {MEASURES.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
        </div>

        {feats.length > 0 && (
          <fieldset className="ctl feats">
            <legend>OpenType features in {fam.name}</legend>
            {feats.map((f) => (
              <div key={f.tag} className="feat">
                <button type="button" aria-pressed={d.features.includes(f.tag)}
                  onClick={() => { d.setFeatures(toggleFeature(d.features, f.tag)); announce(`${f.label} ${d.features.includes(f.tag) ? 'off' : 'on'}`) }}>
                  {f.label} <span className="tag">{f.tag}</span>
                </button>
                <FeatureDemo compact feature={f} family={fam.css} axes={fvs} />
              </div>
            ))}
          </fieldset>
        )}

        <fieldset className="ctl">
          <legend>View</legend>
          <div className="seg">
            <button type="button" aria-pressed={d.invert} onClick={() => d.setInvert(!d.invert)}>Inverted</button>
            <button type="button" aria-pressed={d.italic} onClick={() => d.setItalic(!d.italic)}>Italic</button>
          </div>
        </fieldset>

        <div className="ctl">
          <label htmlFor="t-compare">Compare with</label>
          <select id="t-compare" value={d.compare || ''} onChange={(e) => d.setCompare(e.target.value || null)}>
            <option value="">Nothing</option>
            {families.filter((f) => f.slug !== fam.slug).map((f) => <option key={f.slug} value={f.slug}>{f.name} — {f.for}</option>)}
          </select>
        </div>
      </div>
    </div>
  )
}
