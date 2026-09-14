export default function Legend() {
  return (
    <aside className="legend" aria-label="How to read this page">
      <ul className="legend__list">
        <li className="legend__row">
          <span className="mark mark--model" aria-hidden="true" />
          <span>
            <strong>Square: the model said it.</strong> A guess, a hunch, a plan, a request. It
            counts for nothing until something else confirms it.
          </span>
        </li>
        <li className="legend__row">
          <span className="mark mark--fact" aria-hidden="true" />
          <span>
            <strong>Circle: the machine proved it.</strong> The simulator or the Python controller
            actually observed this, and it is stamped. This is what the agent is allowed to act on.
          </span>
        </li>
      </ul>
      <p className="legend__note">
        Shape and label carry the meaning, not colour, so this survives a black and white print.
      </p>
    </aside>
  )
}
