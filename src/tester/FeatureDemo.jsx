// Shows what a feature does: the same string without and with it. Tabular
// figures are meaningless until two columns of numbers line up, so table-type
// features render as right-aligned columns. Braces in a demo string mark the
// only part the feature applies to.
import { featureStyle } from './features.js'

function Marked({ text, on, tag }) {
  const parts = text.split(/(\{[^}]*\})/)
  return parts.map((p, i) =>
    p.startsWith('{') ? (
      <span key={i} style={on ? featureStyle(['liga', tag]) : undefined}>{p.slice(1, -1)}</span>
    ) : (
      <span key={i}>{p}</span>
    ),
  )
}

export function FeatureSample({ feature, on, family, text, axes = '' }) {
  const marked = text.includes('{')
  // "Off" is the browser default (standard ligatures on) - except for liga itself.
  const off = feature.tag === 'liga' ? [] : ['liga']
  const whole = marked ? off : on ? [...off, feature.tag] : off
  const style = { fontFamily: family, fontVariationSettings: axes || undefined, ...featureStyle(feature.tag === 'liga' && on ? ['liga'] : whole) }
  return (
    <span className={feature.table ? 'fs fs-table' : 'fs'} style={style}>
      {marked ? <Marked text={text} on={on} tag={feature.tag} /> : text}
    </span>
  )
}

export default function FeatureDemo({ feature, family, axes, text, compact = false }) {
  const t = text || feature.demo(feature.chars)
  return (
    <div className={compact ? 'fdemo compact' : 'fdemo'}>
      <div className="fdemo-col">
        <span className="fdemo-label">Off</span>
        <FeatureSample feature={feature} on={false} family={family} text={t} axes={axes} />
      </div>
      <div className="fdemo-col">
        <span className="fdemo-label">{feature.tag} on</span>
        <FeatureSample feature={feature} on family={family} text={t} axes={axes} />
      </div>
    </div>
  )
}
