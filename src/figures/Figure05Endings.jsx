import { useState } from 'react'
import { useElementWidth } from '../lib/useElementWidth'
import { ink } from './ink'
import { Card, CardHead, Chip } from './parts'
import { wrapText } from './wrapText'

/**
 * Figure 5: two actions that both come back `status: ok`, and only one of them ends the incident.
 *
 * The reader can restart (which is not the fix), roll back (which is), and try to close at any
 * point. Closing is refused until a verification has passed and been cited, so the terminal
 * status only leaves `running` for a reason.
 *
 * The numbers and effects are the ones this incident actually produces: a restart on the wrong
 * service drops latency by 100ms and leaves the error rate untouched, while the rollback clears
 * the known-bad release.
 */

const TERMINALS = ['running', 'resolved', 'escalated', 'aborted', 'budget_exhausted', 'failed']

const WORLD = {
  broken: { success: 0.81, p95: 2750 },
  restarted: { success: 0.81, p95: 2650 },
  rolledback: { success: 0.996, p95: 360 },
}

const LINE = 21
const CHIP_H = 28
const CHIP_ROW = 36

export default function Figure05Endings() {
  const [wrapRef, width] = useElementWidth(680)

  const [world, setWorld] = useState('broken')
  const [log, setLog] = useState([])
  const [terminal, setTerminal] = useState('running')

  const pad = 18
  const w = Math.max(260, width - pad * 2)
  const x = pad
  const narrow = w < 470

  const state = WORLD[world]
  const successMet = state.success >= 0.99
  const p95Met = state.p95 <= 800
  const criteriaMet = successMet && p95Met

  const hasVerified = log.some((entry) => entry.tool === 'verify_recovery')
  const hasActed = log.some((entry) => entry.tool !== 'verify_recovery' && entry.tool !== 'close_incident')
  const finished = terminal !== 'running'

  // --- actions -----------------------------------------------------------------------------

  const restart = () => {
    setWorld('restarted')
    setLog((entries) => [
      ...entries,
      {
        tool: 'restart_service',
        arg: 'checkout-service',
        status: 'status: ok',
        note: 'service restarted; no confirmed root-cause remediation',
      },
    ])
  }

  const rollback = () => {
    setWorld('rolledback')
    setLog((entries) => [
      ...entries,
      {
        tool: 'rollback_deployment',
        arg: 'checkout-service, 2.4.0',
        status: 'status: ok',
        note: 'known-bad release removed',
      },
    ])
  }

  const verify = () => {
    setLog((entries) => [
      ...entries,
      {
        tool: 'verify_recovery',
        arg: '',
        status: `criteria_met: ${criteriaMet}`,
        note: `success ${state.success}   p95 ${state.p95} ms`,
      },
    ])
  }

  const close = () => {
    if (!hasVerified) {
      setLog((entries) => [
        ...entries,
        {
          tool: 'close_incident',
          arg: '',
          status: 'error',
          note: 'Latest verify_recovery evidence must be cited.',
        },
      ])
      return
    }
    if (!criteriaMet) {
      setLog((entries) => [
        ...entries,
        { tool: 'close_incident', arg: '', status: 'error', note: 'Recovery criteria are not met.' },
      ])
      return
    }
    setLog((entries) => [
      ...entries,
      {
        tool: 'close_incident',
        arg: '',
        status: 'status: ok',
        note: 'closed: true, citing the verification',
      },
    ])
    setTerminal('resolved')
  }

  const reset = () => {
    setWorld('broken')
    setLog([])
    setTerminal('running')
  }

  // --- layout ------------------------------------------------------------------------------

  // The objective is written in the simulator's own units, so the card spells out what the two
  // numbers are rather than leaving the reader to guess at a success rate and a percentile.
  const keyLines = wrapText(
    'success rate: the share of checkouts that worked. p95: the slowest 5% still finish under this.',
    w - 44,
    5,
  )

  const objectiveY = 6
  const objectiveH = 118 + keyLines.length * LINE + 12
  const logY = objectiveY + objectiveH + 16

  const placed = []
  let cursor = logY + 66
  for (const entry of log) {
    const stream = wrapText(entry.note, w - 44, 4)
    const argLine = narrow && entry.arg ? LINE : 0
    placed.push({ entry, stream, argLine, y: cursor })
    cursor += 26 + stream.length * LINE + argLine + 10
  }
  const logH = 66 + (placed.length ? cursor - logY - 66 : LINE) + 12
  const terminalY = logY + logH + 16

  // Lay the six status values out as chips that wrap inside their card.
  const chipRows = []
  let chipRow = []
  let chipX = 0
  for (const name of TERMINALS) {
    const chipW = name.length * 8.4 + 26
    if (chipX + chipW > w - 44 && chipRow.length) {
      chipRows.push(chipRow)
      chipRow = []
      chipX = 0
    }
    chipRow.push({ name, offset: chipX, width: chipW })
    chipX += chipW + 8
  }
  if (chipRow.length) chipRows.push(chipRow)

  const closingLines = wrapText(
    criteriaMet
      ? 'The objective is met, so this is a real ending.'
      : 'The objective is still violated, so there is no resolution to record.',
    w - 44,
    4,
  )

  const terminalH = 46 + chipRows.length * CHIP_ROW + closingLines.length * LINE + 14
  const height = terminalY + terminalH + 6

  // --- controls ----------------------------------------------------------------------------

  const controls = []
  if (!finished) {
    if (world === 'broken') {
      controls.push({ label: 'Restart checkout-service', onClick: restart })
      controls.push({ label: 'Roll back to 2.4.0', onClick: rollback, primary: true })
    }
    if (hasActed && !hasVerified) {
      controls.push({ label: 'Call verify_recovery', onClick: verify, primary: true })
    }
    controls.push({ label: 'Try to close the incident', onClick: close })
  }
  controls.push({ label: 'Start over', onClick: reset, quiet: true })

  return (
    <div className="fig" ref={wrapRef}>
      <svg
        className="fig__svg"
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={`The checkout objective is ${criteriaMet ? 'met' : 'still violated'}. Terminal status: ${terminal}.`}
      >
        <Card x={x} y={objectiveY} width={w} height={objectiveH} tone="fact" />
        <CardHead
          x={x + 22}
          y={objectiveY + 22}
          tone="fact"
          shape="circle"
          label={narrow ? 'THE OBJECTIVE' : 'THE CUSTOMER FACING OBJECTIVE'}
        />
        <text x={x + 22} y={objectiveY + 66} className="fig-mono">
          success {state.success}
        </text>
        <text
          x={x + w - 22}
          y={objectiveY + 66}
          textAnchor="end"
          className="fig-mono"
          style={ink(successMet ? 'var(--muted)' : 'var(--accent-b-ink)')}
        >
          {successMet ? 'needs 0.99, met' : 'needs 0.99'}
        </text>
        <text x={x + 22} y={objectiveY + 92} className="fig-mono">
          p95 {state.p95} ms
        </text>
        <text
          x={x + w - 22}
          y={objectiveY + 92}
          textAnchor="end"
          className="fig-mono"
          style={ink(p95Met ? 'var(--muted)' : 'var(--accent-b-ink)')}
        >
          {p95Met ? 'needs 800, met' : 'needs 800'}
        </text>
        {keyLines.map((line, index) => (
          <text key={line} x={x + 22} y={objectiveY + 118 + index * LINE} className="fig-muted">
            {line}
          </text>
        ))}

        <Card x={x} y={logY} width={w} height={logH} tone="model" />
        <CardHead x={x + 22} y={logY + 22} tone="model" shape="square" label="WHAT THE MODEL REQUESTED" />
        {log.length === 0 ? (
          <text x={x + 22} y={logY + 70} className="fig-muted">
            nothing yet
          </text>
        ) : null}
        {placed.map(({ entry, stream, argLine, y }, index) => (
          <g key={`${entry.tool}-${index}`}>
            <text x={x + 22} y={y + 16} className="fig-mono" style={ink('var(--accent-a-ink)')}>
              {narrow ? entry.tool : `${entry.tool}(${entry.arg})`}
            </text>
            <text
              x={x + w - 22}
              y={y + 16}
              textAnchor="end"
              className="fig-mono"
              style={ink(entry.status === 'error' ? 'var(--accent-b-ink)' : 'var(--muted)')}
            >
              {entry.status}
            </text>
            {argLine ? (
              <text x={x + 22} y={y + 16 + LINE} className="fig-muted">
                {entry.arg}
              </text>
            ) : null}
            {stream.map((line, lineIndex) => (
              <text key={line} x={x + 22} y={y + 16 + argLine + (lineIndex + 1) * LINE} className="fig-muted">
                {line}
              </text>
            ))}
          </g>
        ))}

        <Card x={x} y={terminalY} width={w} height={terminalH} tone="plain" />
        <text x={x + 22} y={terminalY + 30} className="fig-label">
          TERMINAL STATUS
        </text>
        {chipRows.map((row, rowIndex) =>
          row.map((chip) => (
            <Chip
              key={chip.name}
              x={x + 22 + chip.offset}
              y={terminalY + 48 + rowIndex * CHIP_ROW}
              width={chip.width}
              height={CHIP_H}
              radius={8}
              selected={chip.name === terminal}
              label={chip.name}
            />
          )),
        )}
        {closingLines.map((line, index) => (
          <text
            key={line}
            x={x + 22}
            y={terminalY + 48 + chipRows.length * CHIP_ROW + 14 + index * LINE}
            className="fig-muted"
          >
            {line}
          </text>
        ))}
      </svg>

      <div className="fig__controls">
        {controls.map((control) => (
          <button
            key={control.label}
            type="button"
            className={`fig-btn${control.primary ? ' fig-btn--primary' : ''}${control.quiet ? ' fig-btn--quiet' : ''}`}
            onClick={control.onClick}
          >
            {control.label}
          </button>
        ))}
      </div>

      <p className="fig__live" aria-live="polite">
        {finished ? 'The run ended resolved. Notice which of the two ok results earned it.' : ''}
      </p>
    </div>
  )
}
