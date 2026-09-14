import { useId, useState } from 'react'

/**
 * A piece of domain vocabulary, with a short explanation the reader can open in place.
 *
 * Collapsed, the term carries a small green `<>`. Opened, the explanation appears wrapped in the
 * same green as `<explanation>`, so the angle brackets and the sentence read as one thing, and
 * clicking anywhere in it closes it again.
 *
 * Later appearances of a term pass no children and render as plain monospace text with no
 * control, so the page explains each term once and then just uses it.
 */
export default function Term({ name, children }) {
  const id = useId()
  const [open, setOpen] = useState(false)

  if (!children) {
    return <span className="term">{name}</span>
  }

  const toggle = () => setOpen((value) => !value)

  // Selecting the explanation to copy it should not also close it.
  const collapse = () => {
    if (window.getSelection()?.toString()) return
    setOpen(false)
  }

  return (
    <span className={`term-group${open ? ' term-group--open' : ''}`}>
      <button type="button" className="term-group__toggle" aria-expanded={open} aria-controls={id} onClick={toggle}>
        <span className="term">{name}</span>
        <span className="visually-hidden"> explanation</span>
        {open ? null : (
          <span className="term-chip__frame" aria-hidden="true">
            {'<>'}
          </span>
        )}
      </button>
      {open ? (
        <span className="term-chip__body" id={id} onClick={collapse}>
          {children}
        </span>
      ) : null}
    </span>
  )
}
