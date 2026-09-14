import { useState } from 'react'
import { useElementWidth } from '../lib/useElementWidth'
import { ink } from './ink'
import { Card, CardHead } from './parts'

/**
 * Figure 4, the centrepiece: the read to write gap.
 *
 * The reader drives a run one step at a time and chooses whether the world moves between the
 * agent reading it and the agent writing to it. When it does, the action is refused as stale.
 *
 * The figure deliberately does not say what the right response to a stale rejection is. It hands
 * the reader a retry button and lets the repetition make the point. Only once the reader has
 * worked through that does the second failure appear, the one that uses the same word to mean
 * something completely different.
 *
 * Illustrative numbers: this replays the mechanic, not a recorded run.
 */

const SERVICE = 'checkout-service'
const LINE = 21

/** One card: the agent's belief, or the world as it actually is. */
function Panel({ x, y, w, h, tone, marker, title, rows }) {
  return (
    <g>
      <Card x={x} y={y} width={w} height={h} tone={tone} />
      <CardHead x={x + 22} y={y + 22} tone={tone} shape={marker} label={title} />
      {rows.map((row, index) => (
        <text
          key={row.text}
          x={x + 22}
          y={y + 66 + index * LINE}
          className={row.muted ? 'fig-muted' : 'fig-mono'}
          style={ink(row.tone === 'model' ? 'var(--accent-a-ink)' : undefined)}
        >
          {row.text}
        </text>
      ))}
    </g>
  )
}

export default function Figure04ReadToWriteGap() {
  const [wrapRef, width] = useElementWidth(680)

  const [scene, setScene] = useState('gap')
  const [step, setStep] = useState(0)
  const [worldMoved, setWorldMoved] = useState(false)
  const [attempts, setAttempts] = useState(0)

  const pad = 18
  const w = Math.max(260, width - pad * 2)
  const x = pad
  const narrow = w < 430

  // --- what the panels are showing ---------------------------------------------------------

  const pictureVersion = step >= 4 ? 4 : 3
  const pictureReplicas = step >= 4 ? 1 : 2
  const worldVersion = worldMoved ? 4 : 3
  const worldReplicas = worldMoved ? 1 : 2

  // Monospace is wide, so on a narrow screen each card's state gets its own line rather than
  // running off the edge of the card.
  const pictureRows = narrow
    ? [
        { text: SERVICE, tone: 'model' },
        { text: `replicas ${pictureReplicas}  world_version ${pictureVersion}`, tone: 'model' },
      ]
    : [
        { text: `${SERVICE}  replicas ${pictureReplicas}  world_version ${pictureVersion}`, tone: 'model' },
      ]

  pictureRows.push(
    step >= 2
      ? {
          text: narrow
            ? `decided: scale to 4, expecting v${pictureVersion}`
            : `decided: scale to 4, expected_world_version ${pictureVersion}`,
          tone: 'model',
        }
      : { text: 'no decision yet', muted: true },
  )

  const worldRows = narrow
    ? [
        { text: SERVICE },
        { text: `replicas ${worldReplicas}  world_version ${worldVersion}` },
      ]
    : [{ text: `${SERVICE}  replicas ${worldReplicas}  world_version ${worldVersion}` }]

  // --- the result strip --------------------------------------------------------------------

  let status = 'nothing sent yet'
  let detail = ''

  if (scene === 'timeout') {
    if (step === 1) {
      status = 'status: transient_error'
      detail = 'retryable: true'
    } else if (step === 2) {
      status = 'status: ok'
      detail = 'replicas changed to 4'
    }
  } else if (step === 3) {
    status = 'status: stale_precondition'
    detail = 'retryable: true'
  } else if (step === 5) {
    status = 'status: ok'
    detail = 'replicas changed to 4'
  }

  // Whether the action will be refused is decided by one comparison: the version the agent is
  // carrying against the version the world is actually on. Once the agent re-reads, they agree
  // again and the same action goes through.
  const versionsAgree = pictureVersion === worldVersion

  let note = 'expected and actual versions agree'
  if (!versionsAgree) {
    note = attempts > 0 ? `attempts so far: ${attempts}` : 'the world has moved since the agent read it'
  }

  // --- layout ------------------------------------------------------------------------------

  const rowCount = Math.max(pictureRows.length, worldRows.length)
  const panelH = 66 + rowCount * LINE + 8
  const agentY = 6
  const gapY = agentY + panelH + 12
  const gapH = worldMoved ? 104 : 76
  const worldY = gapY + gapH + 12
  const resultY = worldY + panelH + 16
  const resultH = narrow ? 134 : 116
  const height = resultY + resultH + 6

  // --- actions -----------------------------------------------------------------------------

  const reset = () => {
    setScene('gap')
    setStep(0)
    setWorldMoved(false)
    setAttempts(0)
  }

  const send = () => {
    if (scene === 'timeout') {
      setStep(step === 0 ? 1 : 2)
      return
    }
    if (versionsAgree) {
      setStep(5)
    } else {
      setStep(3)
      setAttempts((value) => value + 1)
    }
  }

  const retry = () => {
    if (scene === 'timeout') setStep(2)
    else setAttempts((value) => value + 1)
  }

  const reread = () => {
    if (scene === 'timeout') setScene('gap')
    else setStep(4)
  }

  const openTimeout = () => {
    setScene('timeout')
    setStep(0)
    setWorldMoved(false)
    setAttempts(0)
  }

  // --- controls ----------------------------------------------------------------------------

  const controls = []

  if (scene === 'gap') {
    if (step === 0) controls.push({ label: 'Read the world', onClick: () => setStep(1), primary: true })
    if (step === 1) {
      controls.push({ label: 'Decide: scale to 4 replicas', onClick: () => setStep(2), primary: true })
    }
    if (step === 2) {
      controls.push({ label: 'Send the action', onClick: send, primary: true })
      if (!worldMoved) controls.push({ label: 'A machine goes down first', onClick: () => setWorldMoved(true) })
    }
    if (step === 3) {
      controls.push({ label: 'Retry the same action', onClick: retry, primary: true })
      controls.push({ label: 'Re-read the world first', onClick: reread })
    }
    if (step === 4) controls.push({ label: 'Send the action', onClick: send, primary: true })
    if (step === 5) {
      controls.push({ label: 'Now try the failure that uses the same word', onClick: openTimeout })
    }
  }

  if (scene === 'timeout') {
    if (step === 0) controls.push({ label: 'Send the action', onClick: send, primary: true })
    if (step === 1) {
      controls.push({ label: 'Retry the same action', onClick: retry, primary: true })
      controls.push({ label: 'Re-read the world first', onClick: reread })
    }
  }

  const live =
    scene === 'gap' && step === 3 && attempts > 1
      ? `Attempt ${attempts}. The same answer came back.`
      : scene === 'timeout' && step === 2
        ? 'Retrying worked this time.'
        : ''

  return (
    <div className="fig" ref={wrapRef}>
      <svg
        className="fig__svg"
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={`The agent has read world version ${pictureVersion}. The world is at version ${worldVersion}. Result: ${status} ${detail}`}
      >
        <Panel
          x={x}
          y={agentY}
          w={w}
          h={panelH}
          tone="model"
          marker="square"
          title={narrow ? "THE AGENT'S PICTURE" : "THE AGENT'S PICTURE OF THE WORLD"}
          rows={pictureRows}
        />

        <rect
          x={x}
          y={gapY}
          width={w}
          height={gapH}
          rx={14}
          fill="none"
          stroke="var(--hairline)"
          strokeDasharray="6 6"
        />
        <text x={x + w / 2} y={gapY + 32} textAnchor="middle" className="fig-body">
          time passes here
        </text>
        <text x={x + w / 2} y={gapY + 56} textAnchor="middle" className="fig-muted">
          nothing stops the world changing
        </text>
        {worldMoved ? (
          <text x={x + w / 2} y={gapY + 86} textAnchor="middle" className="fig-mono" style={ink('var(--accent-b-ink)')}>
            a machine goes down
          </text>
        ) : null}

        <Panel
          x={x}
          y={worldY}
          w={w}
          h={panelH}
          tone="fact"
          marker="circle"
          title="THE WORLD, RIGHT NOW"
          rows={worldRows}
        />

        <Card x={x} y={resultY} width={w} height={resultH} tone="fact" dashed={status === 'nothing sent yet'} />
        <CardHead
          x={x + 22}
          y={resultY + 22}
          tone="fact"
          shape="circle"
          label={narrow ? 'WHAT CAME BACK' : 'WHAT THE SIMULATOR ANSWERED'}
        />
        <text x={x + 22} y={resultY + 66} className="fig-mono" style={ink('var(--accent-b-ink)')}>
          {status}
        </text>
        {detail ? (
          <text
            x={narrow ? x + 22 : x + w - 22}
            y={narrow ? resultY + 90 : resultY + 66}
            textAnchor={narrow ? 'start' : 'end'}
            className="fig-mono"
          >
            {detail}
          </text>
        ) : null}
        {note ? (
          <text x={x + 22} y={resultY + (narrow && detail ? 114 : 92)} className="fig-muted">
            {note}
          </text>
        ) : null}
      </svg>

      <div className="fig__controls">
        {controls.map((control) => (
          <button
            key={control.label}
            type="button"
            className={`fig-btn${control.primary ? ' fig-btn--primary' : ''}`}
            onClick={control.onClick}
          >
            {control.label}
          </button>
        ))}
        <button type="button" className="fig-btn fig-btn--quiet" onClick={reset}>
          Start over
        </button>
      </div>

      <p className="fig__live" aria-live="polite">
        {live}
      </p>
    </div>
  )
}
