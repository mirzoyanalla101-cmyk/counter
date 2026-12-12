// A family's name drawn from its own outlines (scripts/fonts/art.py). Lets an
// index show five faces without downloading five fonts.
export default function NamePath({ fam, height = '1em', className = '' }) {
  const p = fam.namePath
  return (
    <svg className={`namepath ${className}`} viewBox={p.viewBox} style={{ height }} role="img" aria-label={fam.name} preserveAspectRatio="xMinYMid meet">
      <path d={p.d} fill="currentColor" />
    </svg>
  )
}
