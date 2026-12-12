// One pane of specimen text. Size, leading, tracking and axes come from CSS
// custom properties set on the stage by the tester, so a slider never causes
// a React render here. Only discrete choices (face, features, alignment)
// arrive as props.
import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import Editable from './Editable.jsx'
import { featureStyle } from './features.js'
import { MEASURES } from './scale.js'
import { useFontStatus, fileSize } from '../lib/fonts.js'
import { familyPath, kb } from '../lib/families.js'

const Stage = forwardRef(function Stage({ fam, prefix, d, text, onText, autoFocus, onEscape }, ref) {
  const status = useFontStatus(fam, { style: d.italic ? 'italic' : 'normal' })
  const fvs = fam.meta.axes.map((a) => `"${a.tag}" var(--${prefix}-${a.tag})`).join(', ')
  const ch = MEASURES.find((m) => m.id === d.measure)?.ch
  const style = {
    fontFamily: fam.css,
    fontStyle: d.italic ? 'italic' : 'normal',
    fontVariationSettings: fvs,
    textAlign: d.align,
    maxWidth: ch ? `${ch}ch` : undefined,
    ...featureStyle(d.features),
  }
  const size = fileSize(fam, d.italic ? 'text_italic' : 'text')
  return (
    <section className="pane" data-font={status} aria-label={`${fam.name} sample`}>
      <div className="pane-head">
        <Link to={familyPath(fam)} className="pane-name">{fam.name}</Link>
        <span className="pane-status" aria-live="polite">
          {status === 'loading' && `Loading ${fam.name}${size ? ` · ${kb(size)}` : ''}…`}
          {status === 'failed' && `${fam.name} did not load. Showing a matched fallback; your settings still work.`}
        </span>
      </div>
      <Editable
        ref={ref}
        className="sample"
        style={style}
        label={`Sample text set in ${fam.name}. Editable: type to replace it.`}
        text={text}
        onText={onText}
        autoFocus={autoFocus}
        onEscape={onEscape}
      />
    </section>
  )
})

export default Stage
