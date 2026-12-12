// The attribution line that sits on every page of a family (brief: the rule).
export default function Credit({ fam, long = false }) {
  const s = fam.source
  return (
    <p className="credit">
      {fam.name} is a fictional Counter family. It is shown here as a placeholder: the letters you see are{' '}
      <a href={s.url} rel="noopener">{s.font}</a>, designed by {s.designer}, used under the {s.licence}.
      {long && <> The licence text travels with the font files (<a href={`/fonts/v1/${fam.slug}/OFL.txt`}>OFL.txt</a>). Counter claims no part of this design.</>}
    </p>
  )
}
