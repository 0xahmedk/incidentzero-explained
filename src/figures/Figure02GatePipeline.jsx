import { useState } from 'react'
import { useElementWidth } from '../lib/useElementWidth'
import { ink } from './ink'
import { Card, CardHead } from './parts'
import { wrapText } from './wrapText'

/**
 * Figure 2: the gate pipeline.
 *
 * The reader picks something for the model to ask for, and watches where it dies. The gates it
 * never reaches are drawn as skipped, which is the point: a proposal that fails early costs no
 * tool budget and never touches the simulator.
 */

const GATES = [
  { wide: 'is the tool real, and are the arguments valid?', short: 'is the call valid?' },
  { wide: 'does this action need a human?', short: 'does it need a human?' },
  { wide: 'has this exact action been tried too often?', short: 'is it a repeat?' },
  { wide: 'is there tool budget left?', short: 'budget left?' },
  { wide: 'send it to the simulator', short: 'send it' },
]

const PROPOSALS = [
  {
    key: 'valid',
    label: 'Read the checkout metrics',
    lines: ['get_metrics(', '  service = "checkout-service")'],
    stops: null,
    outcome: 'status: ok',
    told: 'the metrics came back, and the model can read them',
  },
  {
    key: 'invented',
    label: 'Ask for a tool that does not exist',
    lines: ['restart_everything()'],
    stops: 0,
    outcome: 'validation_error',
    told: 'Unknown tool: restart_everything',
  },
  {
    key: 'extra',
    label: 'Add an argument nobody defined',
    lines: ['get_metrics(', '  service = "checkout-service",', '  depth = 3)'],
    stops: 0,
    outcome: 'validation_error',
    told: 'Additional properties are not allowed',
  },
  {
    key: 'risky',
    label: 'Roll the deployment back',
    lines: ['rollback_deployment(', '  service = "checkout-service",', '  target_version = "2.4.0")'],
    stops: 1,
    outcome: 'approval_denied',
    told: 'was not executed. Choose a different action or escalate.',
  },
  {
    key: 'loop',
    label: 'Ask for the same restart a third time',
    lines: ['restart_service(', '  service = "checkout-service")'],
    stops: 2,
    outcome: 'loop_blocked',
    told: 'proposed 3 times with identical arguments',
  },
  {
    key: 'budget',
    label: 'Read one more metric with the budget spent',
    lines: ['get_metrics(', '  service = "order-db")'],
    stops: 3,
    outcome: 'budget exhausted',
    told: 'the run has no tool calls left to spend',
  },
]

const LINE = 21
const GATE_H = 54

export default function Figure02GatePipeline() {
  const [wrapRef, width] = useElementWidth(680)
  const [picked, setPicked] = useState(null)

  const pad = 18
  const w = Math.max(260, width - pad * 2)
  const x = pad
  const narrow = w < 430

  const proposal = PROPOSALS.find((item) => item.key === picked) ?? null
  const stops = proposal ? proposal.stops : -1

  const gateStatus = (index) => {
    if (!proposal) return 'idle'
    if (stops === null) return 'passed'
    if (index < stops) return 'passed'
    if (index === stops) return 'stopped'
    return 'skipped'
  }

  const toldLines = proposal ? wrapText(proposal.told, w - 44, 5) : []
  const trailing = proposal && !narrow
    ? wrapText(
        stops === null ? 'this one reached the world' : `nothing past gate ${stops + 2} was spent`,
        w - 44,
        3,
      )
    : []

  const callY = 6
  const callH = 68 + (proposal ? proposal.lines.length * LINE : LINE) + 18
  const gateY = (index) => callY + callH + 16 + index * (GATE_H + 9)
  const resultY = gateY(GATES.length - 1) + GATE_H + 18
  const resultH = 92 + toldLines.length * LINE + trailing.length * LINE + 18
  const height = resultY + resultH + 6

  const label = narrow
    ? { idle: '', passed: 'passed', stopped: 'stopped', skipped: 'skipped' }
    : { idle: '', passed: 'passed', stopped: 'stopped here', skipped: 'never reached' }

  return (
    <div className="fig" ref={wrapRef}>
      <svg
        className="fig__svg"
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={
          proposal
            ? `A proposed tool call that ${stops === null ? 'passes every gate and reaches the simulator' : `stops at gate ${stops + 1}`}.`
            : 'Pick something for the model to ask for, and watch which gate stops it.'
        }
      >
        <Card x={x} y={callY} width={w} height={callH} tone="model" dashed={!proposal} />
        <CardHead x={x + 22} y={callY + 22} tone="model" shape="square" label="THE MODEL PROPOSES" />
        {proposal ? (
          proposal.lines.map((line, index) => (
            <text
              key={line}
              x={x + 22}
              y={callY + 68 + index * LINE}
              className="fig-mono"
              style={ink('var(--accent-a-ink)')}
            >
              {line}
            </text>
          ))
        ) : (
          <text x={x + 22} y={callY + 72} className="fig-muted">
            nothing proposed yet
          </text>
        )}

        {GATES.map((gate, index) => {
          const status = gateStatus(index)
          const y = gateY(index)
          const skipped = status === 'skipped'
          const stopped = status === 'stopped'

          return (
            <g key={gate.wide} opacity={skipped ? 0.4 : 1}>
              <Card x={x} y={y} width={w} height={GATE_H} radius={11} tone={stopped ? 'fact' : 'plain'} strong={stopped} dashed={skipped} />
              <text x={x + 20} y={y + GATE_H / 2 + 5} className="fig-mono" style={ink('var(--muted)')}>
                {index + 1}
              </text>
              <text x={x + 42} y={y + GATE_H / 2 + 5} className="fig-body">
                {narrow ? gate.short : gate.wide}
              </text>
              {status === 'idle' ? null : (
                <text
                  x={x + w - 18}
                  y={y + GATE_H / 2 + 5}
                  textAnchor="end"
                  className="fig-muted"
                  style={ink(stopped ? 'var(--accent-b-ink)' : undefined)}
                >
                  {label[status]}
                </text>
              )}
            </g>
          )
        })}

        <Card x={x} y={resultY} width={w} height={resultH} tone="fact" dashed={!proposal} strong={!!proposal} />
        <CardHead x={x + 22} y={resultY + 22} tone="fact" shape="circle" label="THE MODEL IS TOLD" />
        {proposal ? (
          <>
            <text x={x + 22} y={resultY + 68} className="fig-mono" style={ink('var(--accent-b-ink)')}>
              {proposal.outcome}
            </text>
            {toldLines.map((line, index) => (
              <text key={line} x={x + 22} y={resultY + 94 + index * LINE} className="fig-muted">
                {line}
              </text>
            ))}
            {trailing.map((line, index) => (
              <text
                key={line}
                x={x + 22}
                y={resultY + 94 + (toldLines.length + index) * LINE}
                className="fig-muted"
              >
                {line}
              </text>
            ))}
          </>
        ) : (
          <text x={x + 22} y={resultY + 72} className="fig-muted">
            pick one above
          </text>
        )}
      </svg>

      <div className="fig__controls">
        {PROPOSALS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`fig-btn${picked === item.key ? ' fig-btn--primary' : ''}`}
            onClick={() => setPicked(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="fig__live" aria-live="polite">
        {proposal
          ? stops === null
            ? 'This call passed every gate and ran.'
            : `This call stopped at gate ${stops + 1} of 5.`
          : ''}
      </p>
    </div>
  )
}
