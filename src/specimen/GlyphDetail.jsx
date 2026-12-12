// One glyph, enlarged, with its vertical metrics drawn. x-height and cap
// height are measured by the browser (canvas measureText on "x" and "H");
// ascender and descender come from the font's hhea table (read at build).
// The two sources agreeing is a check on both.
import { useEffect, useRef, useState } from 'react'

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

export default function GlyphDetail({ fam, glyph, onClose }) {
  const dialog = useRef(null)
  const canvas = useRef(null)
  const [copied, setCopied] = useState(false)
  const [found, setFound] = useState(null)
  const [cp, name] = glyph
  const ch = String.fromCodePoint(cp)
  const hex = `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`

  useEffect(() => {
    const d = dialog.current
    if (!d.open) d.showModal()
    const close = () => onClose()
    d.addEventListener('close', close)
    return () => d.removeEventListener('close', close)
  }, [])

  useEffect(() => {
    const c = canvas.current
    const dpr = window.devicePixelRatio || 1
    const W = c.clientWidth, H = c.clientHeight
    c.width = W * dpr; c.height = H * dpr
    const g = c.getContext('2d')
    g.scale(dpr, dpr)
    const m = fam.meta.metrics, upm = m.unitsPerEm
    const size = Math.min(H / ((m.ascender - m.descender) / upm) * 0.86, W * 0.62)
    const base = H * 0.08 + (m.ascender / upm) * size
    const face = `400 ${size}px "${fam.name} Full", ${css('--face-ui')}`
    g.font = face
    const mx = g.measureText('x'), mH = g.measureText('H'), mc = g.measureText(ch)
    const lines = [
      ['Ascender', base - (m.ascender / upm) * size],
      ['Cap height', base - mH.actualBoundingBoxAscent],
      ['x-height', base - mx.actualBoundingBoxAscent],
      ['Baseline', base],
      ['Descender', base - (m.descender / upm) * size],
    ]
    g.clearRect(0, 0, W, H)
    g.font = `400 12px ${css('--face-ui')}`
    g.textBaseline = 'bottom'
    for (const [label, y] of lines) {
      g.fillStyle = label === 'Baseline' ? css('--accent') : css('--rule')
      g.fillRect(0, Math.round(y), W, 1)
      g.fillStyle = css('--ink-2')
      g.fillText(label, 4, Math.round(y) - 2)
    }
    const x = (W - mc.width) / 2
    g.fillStyle = css('--hairline')
    g.fillRect(Math.round(x), base - (m.ascender / upm) * size, 1, ((m.ascender - m.descender) / upm) * size)
    g.fillRect(Math.round(x + mc.width), base - (m.ascender / upm) * size, 1, ((m.ascender - m.descender) / upm) * size)
    g.fillStyle = css('--ink')
    g.font = face
    g.textBaseline = 'alphabetic'
    g.fillText(ch, x, base)
    setFound({ x: Math.round((mx.actualBoundingBoxAscent / size) * upm), cap: Math.round((mH.actualBoundingBoxAscent / size) * upm), adv: Math.round((mc.width / size) * upm) })
  }, [cp])

  const copy = async () => {
    try { await navigator.clipboard.writeText(ch); setCopied(true) } catch { setCopied('fail') }
  }

  return (
    <dialog ref={dialog} className="glyph-dialog" aria-labelledby="gd-title">
      <div className="gd-head">
        <h2 id="gd-title">{name || 'Unnamed character'} <span className="tag">{hex}</span></h2>
        <button type="button" onClick={() => dialog.current.close()}>Close</button>
      </div>
      <canvas ref={canvas} className="gd-canvas" role="img" aria-label={`${ch} in ${fam.name}, with ascender, cap height, x-height, baseline and descender lines`} />
      <dl className="gd-metrics tnum">
        <div><dt>Units per em</dt><dd>{fam.meta.metrics.unitsPerEm}</dd></div>
        <div><dt>x-height (measured / in file)</dt><dd>{found?.x ?? '…'} / {fam.meta.metrics.xHeight}</dd></div>
        <div><dt>Cap height (measured / in file)</dt><dd>{found?.cap ?? '…'} / {fam.meta.metrics.capHeight}</dd></div>
        <div><dt>Advance width of “{ch}”</dt><dd>{found?.adv ?? '…'}</dd></div>
      </dl>
      <p className="row">
        <button type="button" className="btn-primary" onClick={copy}>{copied === true ? `Copied “${ch}”` : copied === 'fail' ? 'Copy blocked by browser' : `Copy “${ch}”`}</button>
      </p>
    </dialog>
  )
}
