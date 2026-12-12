// The editable specimen. contenteditable, not a textarea, because the visitor
// must see real text rendering with a real caret in the face they are judging.
// The cost is that contenteditable accepts anything; so paste and drop are
// reduced to plain text, Enter inserts a line break we control, and Escape
// leaves the region (Tab leaves too: nothing here traps focus).
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

function insertPlain(text) {
  // execCommand keeps the undo stack intact, which a manual Range insert does not.
  if (!document.execCommand('insertText', false, text)) {
    const sel = window.getSelection()
    if (!sel.rangeCount) return
    const r = sel.getRangeAt(0)
    r.deleteContents()
    r.insertNode(document.createTextNode(text))
    r.collapse(false)
  }
}

const Editable = forwardRef(function Editable({ text, label, style, className, onText, autoFocus, onEscape }, ref) {
  const el = useRef(null)
  useImperativeHandle(ref, () => ({
    setText(t) { if (el.current && el.current.innerText !== t) el.current.textContent = t },
    focus() { el.current?.focus() },
    node: () => el.current,
  }))

  useEffect(() => {
    const node = el.current
    node.contentEditable = 'plaintext-only'
    if (node.contentEditable !== 'plaintext-only') node.contentEditable = 'true'
    // Only take focus where a physical keyboard is likely: on a phone this
    // would throw the keyboard over the specimen before anyone has seen it.
    if (autoFocus && window.matchMedia('(pointer: fine)').matches) {
      node.focus()
      const sel = window.getSelection()
      sel.selectAllChildren(node)
    }
  }, [])

  return (
    <div
      ref={el}
      className={className}
      style={style}
      role="textbox"
      aria-multiline="true"
      aria-label={label}
      spellCheck={false}
      tabIndex={0}
      translate="no"
      suppressContentEditableWarning
      onPaste={(e) => {
        e.preventDefault()
        insertPlain(e.clipboardData.getData('text/plain').replace(/\r\n?/g, '\n').slice(0, 2000))
      }}
      onDrop={(e) => {
        e.preventDefault()
        const t = e.dataTransfer.getData('text/plain')
        if (t) insertPlain(t.slice(0, 2000))
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); insertPlain('\n') }
        if (e.key === 'Escape') { e.preventDefault(); e.currentTarget.blur(); onEscape?.() }
        if ((e.metaKey || e.ctrlKey) && ['b', 'i', 'u'].includes(e.key.toLowerCase())) e.preventDefault()
      }}
      onInput={(e) => onText?.(e.currentTarget.innerText.replace(/\n$/, ''))}
    >
      {text}
    </div>
  )
})

export default Editable
