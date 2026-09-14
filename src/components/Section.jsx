import { SECTION_BY_ID } from '../content/sections'

/**
 * Section chrome. The heading is the term the section is built around, in monospace on the same
 * grey an identifier gets everywhere else on the page, with its position in the sequence beside
 * it. Read straight down, the eight headings are the order the agent meets them.
 */
export default function Section({ id, children }) {
  const meta = SECTION_BY_ID[id]
  const headingId = `${id}-title`

  return (
    <section className="section" id={id} aria-labelledby={headingId}>
      <div className="section__rule" aria-hidden="true" />
      <h2 className="section__title" id={headingId}>
        <span className="section__index" aria-hidden="true">
          {String(meta.number).padStart(2, '0')}
        </span>
        <span className="section__term">{meta.term}</span>
      </h2>
      {children}
    </section>
  )
}
