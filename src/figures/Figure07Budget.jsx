import { useState } from 'react'
import { useElementWidth } from '../lib/useElementWidth'
import { ink } from './ink'
import { Card, CardHead } from './parts'
import { wrapText } from './wrapText'

/**
 * Figure 7: the budget, and what a well behaved run does as it approaches the ceiling.
 *
 * The reader steps a run forward until three requests are left, and then has to choose: wrap up
 * with the evidence in hand, or keep investigating. Only one of those paths lands on purpose.
 *
 * The ceilings are the configured ones. The step script is illustrative, built to reach the
 * warning threshold the way a long investigation would.
 */

const MAX_MODEL = 14
const MAX_TOOL = 28
const WARNING_AT = 3

const SCRIPT = [
  { label: 'get_incident', cost: 'tool call', model: 0, tool: 1 },
  { label: 'plan', cost: 'model request', model: 1, tool: 0 },
  { label: 'decide, then get_service_health', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide, then get_service_health', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide, then get_metrics', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide, then get_logs', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide, then get_deployments', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide, then get_runbook', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide, then get_dependencies', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide, then get_metrics', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide', cost: 'model request', model: 1, tool: 0 },
  { label: 'decide, then get_logs', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide, then get_metrics', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide, then get_logs', cost: 'model request + tool call', model: 1, tool: 1 },
  { label: 'decide', cost: 'model request', model: 1, tool: 0 },
]

const FORK = 12
const WRAP_UP = [
  { label: 'verify_recovery', cost: 'tool call, no model request', model: 0, tool: 1 },
  { label: 'escalate_incident', cost: 'tool call, no model request', model: 0, tool: 1 },
]

const LINE = 21

export default function Figure07Budget() {
  const [wrapRef, width] = useElementWidth(680)

  const [done, setDone] = useState(0)
  const [mode, setMode] = useState('none')

  const pad = 18
  const w = Math.max(260, width - pad * 2)
  const x = pad
  const narrow = w < 470

  const steps = mode === 'wrap' ? [...SCRIPT.slice(0, FORK), ...WRAP_UP] : SCRIPT.slice(0, done)
  const usedModel = steps.reduce((total, step) => total + step.model, 0)
  const usedTool = steps.reduce((total, step) => total + step.tool, 0)
  const remaining = MAX_MODEL - usedModel

  const atFork = done === FORK && mode === 'none'
  const exhausted = mode !== 'wrap' && done === SCRIPT.length
  const wrapped = mode === 'wrap'

  const status = wrapped ? 'escalated' : exhausted ? 'budget_exhausted' : 'running'

  // --- actions -----------------------------------------------------------------------------

  const next = () => {
    if (wrapped || exhausted) return
    if (done < FORK) setDone(done + 1)
    else if (mode === 'continue' && done < SCRIPT.length) setDone(done + 1)
  }

  const wrapUp = () => setMode('wrap')
  const keepGoing = () => {
    setMode('continue')
    setDone(FORK + 1)
  }

  const reset = () => {
    setDone(0)
    setMode('none')
  }

  // --- layout ------------------------------------------------------------------------------

  const bandY = 36
  const bandH = 30
  const gap = 4
  const cellW = (w - 40 - gap * (MAX_MODEL - 1)) / MAX_MODEL

  const logY = bandY + bandH + 56
  const rowH = 22
  const logH = 66 + (SCRIPT.length + WRAP_UP.length) * rowH + 14

  const statusY = logY + logH + 18
  const statusLines = wrapText(
    wrapped
      ? 'Three requests still unspent. The run stopped asking and escalated with what it had.'
      : exhausted
        ? 'The last request went on more investigation. Nothing was left to verify or escalate with.'
        : atFork
          ? 'Three requests left. Continue investigating, or stop and wrap up?'
          : 'The run is still investigating.',
    w - 44,
    6,
  )
  const statusH = 92 + statusLines.length * LINE + 18
  const height = statusY + statusH + 6

  // --- controls ----------------------------------------------------------------------------

  const controls = []
  if (!wrapped && !exhausted) {
    if (atFork) {
      controls.push({ label: 'Stop and wrap up', onClick: wrapUp, primary: true })
      controls.push({ label: 'Keep investigating', onClick: keepGoing })
    } else {
      controls.push({ label: 'Next step', onClick: next, primary: true })
      if (done < FORK - 1) {
        controls.push({ label: 'Run to the warning point', onClick: () => setDone(FORK) })
      }
    }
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
        aria-label={`Model requests used: ${usedModel} of ${MAX_MODEL}. Tool calls used: ${usedTool} of ${MAX_TOOL}. Status: ${status}.`}
      >
        <text x={x + 2} y={bandY - 14} className="fig-label">
          MODEL REQUESTS
        </text>
        <text x={x + w - 2} y={bandY - 14} textAnchor="end" className="fig-mono" style={ink('var(--muted)')}>
          {usedModel} of {MAX_MODEL}, {remaining} left
        </text>

        {Array.from({ length: MAX_MODEL }, (_, index) => {
          const cellX = x + 20 + index * (cellW + gap)
          const spent = index < usedModel
          const inWarningZone = index >= MAX_MODEL - WARNING_AT
          return (
            <rect
              key={index}
              x={cellX}
              y={bandY}
              width={cellW}
              height={bandH}
              rx={4}
              fill={spent ? 'var(--fg)' : 'transparent'}
              stroke={spent ? 'var(--fg)' : inWarningZone ? 'var(--accent-b)' : 'var(--panel-edge)'}
              strokeDasharray={spent || inWarningZone ? undefined : '4 4'}
            />
          )
        })}

        <line
          x1={x + 20 + (MAX_MODEL - WARNING_AT) * (cellW + gap) - gap / 2}
          y1={bandY - 6}
          x2={x + 20 + (MAX_MODEL - WARNING_AT) * (cellW + gap) - gap / 2}
          y2={bandY + bandH + 8}
          stroke="var(--accent-b)"
          strokeDasharray="4 4"
        />
        <text x={x + 20} y={bandY + bandH + 30} className="fig-muted">
          the last three are the reserve
        </text>
        <text x={x + w - 20} y={bandY + bandH + 30} textAnchor="end" className="fig-muted">
          tool calls {usedTool} of {MAX_TOOL}
        </text>

        <Card x={x} y={logY} width={w} height={logH} tone="model" />
        <CardHead x={x + 22} y={logY + 22} tone="model" shape="square" label="WHAT THE RUN SPENT" />
        {steps.map((step, index) => (
          <g key={`${step.label}-${index}`}>
            <text x={x + 22} y={logY + 66 + index * rowH} className="fig-mono">
              {narrow ? step.label.replace(/, then .*/, '') : step.label}
            </text>
            <text
              x={x + w - 22}
              y={logY + 66 + index * rowH}
              textAnchor="end"
              className="fig-muted"
            >
              {narrow ? (step.model ? `+${step.model} model` : 'tool') : step.cost}
            </text>
          </g>
        ))}

        <Card
          x={x}
          y={statusY}
          width={w}
          height={statusH}
          tone={exhausted ? 'fact' : 'plain'}
          strong={exhausted}
        />
        <CardHead
          x={x + 22}
          y={statusY + 22}
          tone={exhausted ? 'fact' : 'plain'}
          shape="circle"
          label="STATUS"
        />
        <text
          x={x + 22}
          y={statusY + 66}
          className="fig-mono"
          style={ink(exhausted ? 'var(--accent-b-ink)' : undefined)}
        >
          {status}
        </text>
        {statusLines.map((line, index) => (
          <text key={line} x={x + 22} y={statusY + 92 + index * LINE} className="fig-muted">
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
        {wrapped ? 'Escalated with three requests still unspent.' : ''}
        {exhausted ? 'The run hit the ceiling with nothing left to verify or escalate with.' : ''}
      </p>
    </div>
  )
}
