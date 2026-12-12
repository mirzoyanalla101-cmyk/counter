// A very small text renderer for journal pieces: blank-line paragraphs,
// "## " and "### " headings, "> " quotes, "- " lists, *emphasis*.
const inline = (s) => s.split(/(\*[^*]+\*)/).map((part, i) =>
  part.startsWith('*') && part.endsWith('*') ? <em key={i}>{part.slice(1, -1)}</em> : part)

export default function Render({ text }) {
  return text.trim().split(/\n\s*\n/).map((block, i) => {
    const b = block.trim()
    if (b.startsWith('### ')) return <h3 key={i}>{inline(b.slice(4))}</h3>
    if (b.startsWith('## ')) return <h2 key={i}>{inline(b.slice(3))}</h2>
    if (b.startsWith('> ')) return <blockquote key={i}>{inline(b.replace(/^> /gm, ''))}</blockquote>
    if (b.startsWith('- ')) return <ul key={i}>{b.split('\n').map((l, k) => <li key={k}>{inline(l.replace(/^- /, ''))}</li>)}</ul>
    return <p key={i}>{inline(b)}</p>
  })
}
