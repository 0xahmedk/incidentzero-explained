import { useState } from 'react'
import { useElementWidth } from '../lib/useElementWidth'
import { ink } from './ink'
import { Card, CardHead } from './parts'
import { wrapText } from './wrapText'

/**
 * Figure 3: evidence against assertion, and the chain that justifies the rollback.
 *
 * The reader drops links out of the chain and watches the argument for the rollback change.
 * The ticket's row is the odd one out: it is a claim rather than an observation, and pulling it
 * out changes nothing at all.
 *
 * Each row wears the accent of what it is. Blue is a claim nobody has checked, orange is
 * something the simulator stamped, and at a glance the chain is five orange cards and one blue
 * one, which is the figure's whole argument.
 *
 * Identifiers and values are from the recorded run. The verdict wording is this figure's own.
 */

const ROWS = [
  {
    key: 'ticket',
    stamped: false,
    text: 'the ticket names payment-service',
    narrowLines: ['the ticket names', 'payment-service'],
  },
  {
    key: 'healthy',
    stamped: true,
    evidence: 'EV-0002',
    text: 'payment-service is healthy',
    narrowLines: ['payment-service is healthy'],
  },
  {
    key: 'unhealthy',
    stamped: true,
    evidence: 'EV-0003',
    text: 'checkout-service is unhealthy on version 2.4.1',
    narrowLines: ['checkout-service is unhealthy', 'on version 2.4.1'],
  },
  {
    key: 'metrics',
    stamped: true,
    evidence: 'EV-0005',
    text: 'error rate 19%, p95 latency 2850 ms',
    narrowLines: ['error rate 19%,', 'p95 latency 2850 ms'],
  },
  {
    key: 'logs',
    stamped: true,
    evidence: 'EV-0006',
    text: 'log: “Null state in checkout rule evaluator”',
    narrowLines: ['log: “Null state in', 'checkout rule evaluator”'],
  },
  {
    key: 'deploy',
    stamped: true,
    evidence: 'EV-0007',
    text: 'deploy: 2.4.1 shipped 24 minutes ago, 2.4.0 was the last good release',
    narrowLines: ['deploy: 2.4.1 shipped 24', 'minutes ago, 2.4.0 was good'],
  },
]

const VERDICTS = [
  ['unhealthy', 'Nothing here shows a fault at all. There is nothing to fix.'],
  ['deploy', 'The symptom is real, but nothing ties it to a release. A rollback now would be a guess.'],
  ['logs', 'The timing points at 2.4.1, but nothing in the logs agrees. Thinner, but still a case.'],
  ['healthy', 'The ticket’s suspect has not been ruled out. The rollback could be aimed at the wrong service.'],
  ['metrics', 'The service is unhealthy, but there is no measure of how bad. Still enough to act on.'],
]

const LINE = 21

export default function Figure03EvidenceChain() {
  const [wrapRef, width] = useElementWidth(680)
  const [dropped, setDropped] = useState([])

  const pad = 18
  const w = Math.max(260, width - pad * 2)
  const x = pad
  const narrow = w < 470

  const isOff = (key) => dropped.includes(key)
  const toggle = (key) =>
    setDropped((list) => (list.includes(key) ? list.filter((item) => item !== key) : [...list, key]))

  const lineCount = (row) => (narrow ? row.narrowLines.length : 1)
  const rowH = (row) => 34 + lineCount(row) * LINE

  const listY = 78
  const positions = []
  let cursor = listY
  for (const row of ROWS) {
    positions.push(cursor)
    cursor += rowH(row) + 8
  }
  const listBottom = cursor - 8

  const missing = VERDICTS.find(([key]) => isOff(key))
  const ticketOff = isOff('ticket')
  const everythingElseOn = VERDICTS.every(([key]) => !isOff(key))

  const verdict = missing
    ? missing[1]
    : 'Four stamped observations line up. Rolling back to 2.4.0 is justified.'
  const justified = !missing

  // The wording changes length as the reader drops links, so the card's height is read back off
  // the wrapped lines rather than guessed. A longer verdict grows the card instead of running
  // out of it.
  const verdictLines = wrapText(verdict, w - 48, 6)
  const noteLines = ticketOff && everythingElseOn
    ? wrapText('dropping the ticket changed nothing, because the ticket is not evidence', w - 48, 4)
    : []

  const verdictY = listBottom + 20
  const verdictH = 66 + (verdictLines.length + noteLines.length) * LINE + 18
  const height = verdictY + verdictH + 6

  return (
    <div className="fig" ref={wrapRef}>
      <svg
        className="fig__svg"
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={`The chain of observations behind the rollback. ${verdict}`}
      >
        <text x={x + 2} y={30} className="fig-label">
          WHAT THE AGENT KNOWS
        </text>
        <text x={x + 2} y={56} className="fig-muted">
          {narrow ? 'tap a row to drop it' : 'click a row to drop it from the chain'}
        </text>

        {ROWS.map((row, index) => {
          const y = positions[index]
          const h = rowH(row)
          const off = isOff(row.key)

          return (
            <g
              key={row.key}
              className="fig-hit"
              role="button"
              tabIndex={0}
              aria-pressed={!off}
              aria-label={`${row.text}. ${row.stamped ? `Evidence ${row.evidence}` : 'Not evidence'}.`}
              opacity={off ? 0.35 : 1}
              onClick={() => toggle(row.key)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                toggle(row.key)
              }}
            >
              <Card
                x={x}
                y={y}
                width={w}
                height={h}
                radius={12}
                tone={row.stamped ? 'fact' : 'model'}
                dashed={off}
              />
              {row.stamped ? (
                <circle cx={x + 29} cy={y + 25} r={7} fill="var(--accent-b)" />
              ) : (
                <rect x={x + 22} y={y + 18} width={14} height={14} rx={3} fill="var(--accent-a)" />
              )}
              {(narrow ? row.narrowLines : [row.text]).map((line, lineIndex) => (
                <text key={line} x={x + 48} y={y + 32 + lineIndex * LINE} className="fig-body">
                  {line}
                </text>
              ))}
              <text
                x={x + w - 20}
                y={y + 32}
                textAnchor="end"
                className="fig-mono"
                style={ink(row.stamped ? 'var(--accent-b-ink)' : 'var(--accent-a-ink)')}
              >
                {row.stamped ? row.evidence : 'a claim'}
              </text>
            </g>
          )
        })}

        <Card
          x={x}
          y={verdictY}
          width={w}
          height={verdictH}
          tone={justified ? 'fact' : 'model'}
          strong
        />
        <CardHead
          x={x + 22}
          y={verdictY + 22}
          tone={justified ? 'fact' : 'model'}
          shape={justified ? 'circle' : 'square'}
          label={
            justified
              ? 'THE ROLLBACK IS JUSTIFIED'
              : narrow
                ? 'NOT ENOUGH FOR HIGH RISK'
                : 'NOT ENOUGH FOR A HIGH RISK ACTION'
          }
        />
        {verdictLines.map((line, index) => (
          <text key={line} x={x + 22} y={verdictY + 66 + index * LINE} className="fig-body">
            {line}
          </text>
        ))}
        {noteLines.map((line, index) => (
          <text
            key={line}
            x={x + 22}
            y={verdictY + 66 + (verdictLines.length + index) * LINE}
            className="fig-muted"
          >
            {line}
          </text>
        ))}
      </svg>

      <p className="fig__live" aria-live="polite">
        {ticketOff && everythingElseOn ? 'The ticket was never evidence. Nothing changed.' : ''}
      </p>
    </div>
  )
}
