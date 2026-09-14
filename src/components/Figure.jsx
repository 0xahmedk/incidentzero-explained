/**
 * Every figure on this page is hand-built SVG or canvas, never a charting library, which is what
 * keeps the monochrome constraint enforceable.
 *
 * Until a figure is built, the slot renders as an empty bordered box at roughly the height the
 * finished figure will occupy, so the rhythm of the document is visible. Pass children to
 * replace the placeholder.
 *
 * Accessibility rules that apply to every figure built into this slot:
 *   - drag the reader through the mechanic rather than asserting its conclusion
 *   - always supply `caption`, which states the fix for the problem the figure poses, in words,
 *     so a reader who never touches the control still leaves with the answer
 *   - pass `note` whenever the figure uses invented numbers, so it can never be mistaken for a
 *     recorded result. The one real trace is cited as recorded.
 *   - pause any animation with useInView, and settle it with usePrefersReducedMotion
 */
export default function Figure({ number, slot, caption, note, label = 'The fix', children }) {
  return (
    <figure className="figure">
      <div className={`figure__frame${children ? '' : ' figure__frame--placeholder'}`}>
        {children ? (
          <div className="figure__body">{children}</div>
        ) : (
          <div className="figure__placeholder">
            <span className="figure__label">Figure {number}</span>
            <p className="figure__hint">{slot}</p>
            <span className="figure__status">Interactive figure, not built yet</span>
          </div>
        )}
      </div>
      <figcaption className="figure__caption">
        <span className="figure__caption-label">{label}</span> {caption}
        {note ? <span className="figure__note">{note}</span> : null}
      </figcaption>
    </figure>
  )
}
