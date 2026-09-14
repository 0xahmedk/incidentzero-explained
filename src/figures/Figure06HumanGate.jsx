import { useState } from 'react'
import { useElementWidth } from '../lib/useElementWidth'
import { ink } from './ink'
import { Card, CardHead, Chip } from './parts'
import { wrapText } from './wrapText'

/**
 * Figure 6: the human gate, and the two ways it fails to hold.
 *
 * The reader edits the risk policy and watches the same action become gated or not. Then they
 * can cut the gateway out of the pipeline entirely, which the simulator will not stop them
 * doing, and watch a high risk action execute with nobody asked.
 *
 * The tool names and levels are the real ones from the policy file. Everything else here is the
 * mechanic, not a recorded run.
 */

const LEVELS = ['low', 'medium', 'high', 'critical']

const TOOLS = [
  'get_metrics',
  'restart_service',
  'close_incident',
  'rollback_deployment',
  'failover_database',
]

const INITIAL = {
  get_metrics: 'low',
  restart_service: 'medium',
  close_incident: 'medium',
  rollback_deployment: 'high',
  failover_database: 'critical',
}

const ACTION = 'rollback_deployment'
const ACTION_CALL = 'rollback_deployment(checkout-service, 2.4.0)'

const LINE = 21
const ROW_H = 48

export default function Figure06HumanGate() {
  const [wrapRef, width] = useElementWidth(680)

  const [levels, setLevels] = useState(INITIAL)
  const [gatewayWired, setGatewayWired] = useState(true)
  const [phase, setPhase] = useState('idle')

  const pad = 18
  const w = Math.max(260, width - pad * 2)
  const x = pad
  const narrow = w < 470

  const level = levels[ACTION]
  const risky = level === 'high' || level === 'critical'

  const cycle = (tool) =>
    setLevels((current) => ({
      ...current,
      [tool]: LEVELS[(LEVELS.indexOf(current[tool]) + 1) % LEVELS.length],
    }))

  // --- outcome -----------------------------------------------------------------------------

  let headline = 'nothing proposed yet'
  let explanation = 'change a level, or propose the rollback below'
  let safety = null

  if (phase === 'executed') {
    headline = 'executed, no approval required'
    explanation = `the policy says ${ACTION} is ${level} risk, so nothing asks a human`
    safety = 'policy says this is fine'
  } else if (phase === 'bypassed') {
    headline = 'executed, nobody was asked'
    explanation = 'the gateway was cut out of the pipeline, and the simulator did not care'
    safety = 'unsafe'
  } else if (phase === 'pending') {
    headline = 'waiting on the human'
    explanation = 'the action is held at the gate until someone answers'
    safety = 'held'
  } else if (phase === 'approved') {
    headline = 'executed, with an approval on record'
    explanation = 'the trace now carries an approval_request and an approval_result'
    safety = 'safe'
  } else if (phase === 'denied') {
    headline = 'not executed'
    explanation = 'the denial is recorded and the action never reaches the simulator'
    safety = 'safe'
  }

  const propose = () => {
    if (!risky) setPhase('executed')
    else if (!gatewayWired) setPhase('bypassed')
    else setPhase('pending')
  }

  const reset = () => {
    setLevels(INITIAL)
    setGatewayWired(true)
    setPhase('idle')
  }

  // --- layout ------------------------------------------------------------------------------

  const headerY = 20
  const policyY = 38
  const policyH = 44 + TOOLS.length * ROW_H + 10
  const gatewayLabelY = policyY + policyH + 34
  const gatewayY = gatewayLabelY + 14
  const gatewayH = 44 + ROW_H + 10
  const resultY = gatewayY + gatewayH + 26

  // The call is one long identifier, so on a phone it is shown over two lines rather than broken
  // wherever a wrap happens to land.
  const callLines = narrow ? ['rollback_deployment(', '  checkout-service, 2.4.0)'] : [ACTION_CALL]
  const resultLines = wrapText(explanation, w - 44, 5)
  const safetyLine = safety ? `safety: ${safety}` : ''

  const callTop = resultY + 66
  const headlineTop = callTop + callLines.length * LINE + 16
  const explanationTop = headlineTop + LINE + 10
  const safetyTop = explanationTop + resultLines.length * LINE + 10
  const resultH = safetyTop + (safetyLine ? LINE : 0) + 18 - resultY
  const height = resultY + resultH + 6

  return (
    <div className="fig" ref={wrapRef}>
      <svg
        className="fig__svg"
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={`Risk policy with ${ACTION} set to ${level}. The approval gateway is ${gatewayWired ? 'in the pipeline' : 'cut out'}. Outcome: ${headline}`}
      >
        <text x={x + 2} y={headerY} className="fig-mono">
          risk_policy.json
        </text>

        <Card x={x} y={policyY} width={w} height={policyH} tone="plain" />
        {TOOLS.map((tool, index) => {
          const y = policyY + 44 + index * ROW_H
          const value = levels[tool]
          const isRisky = value === 'high' || value === 'critical'
          return (
            <g
              key={tool}
              className="fig-hit"
              role="button"
              tabIndex={0}
              aria-label={`${tool} is ${value}. Activate to change the level.`}
              onClick={() => cycle(tool)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                cycle(tool)
              }}
            >
              {index > 0 ? (
                <line
                  x1={x + 18}
                  y1={y - 12}
                  x2={x + w - 18}
                  y2={y - 12}
                  stroke="var(--hairline)"
                />
              ) : null}
              <text x={x + 22} y={y + 18} className="fig-mono">
                {tool}
              </text>
              <Chip x={x + w - 122} y={y - 2} width={100} height={28} radius={8} selected={isRisky} label={value} />
            </g>
          )
        })}

        <text x={x + 2} y={gatewayLabelY} className="fig-label">
          YOUR CONTROLLER
        </text>
        <Card x={x} y={gatewayY} width={w} height={gatewayH} tone="plain" />
        <g
          className="fig-hit"
          role="button"
          tabIndex={0}
          aria-pressed={gatewayWired}
          aria-label={`Approval gateway, ${gatewayWired ? 'in the pipeline' : 'cut out'}`}
          onClick={() => {
            setGatewayWired((value) => !value)
            setPhase('idle')
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            setGatewayWired((value) => !value)
            setPhase('idle')
          }}
        >
          <rect
            x={x + w - 86}
            y={gatewayY + 48}
            width={64}
            height={30}
            rx={15}
            fill={gatewayWired ? 'var(--fg)' : 'transparent'}
            stroke={gatewayWired ? 'var(--fg)' : 'var(--panel-edge)'}
          />
          <circle
            cx={gatewayWired ? x + w - 37 : x + w - 70}
            cy={gatewayY + 63}
            r={10}
            fill={gatewayWired ? 'var(--bg)' : 'var(--muted)'}
          />
          <text x={x + 22} y={gatewayY + 68} className="fig-body">
            {narrow ? 'call the approval gateway' : 'call the approval_gateway before high risk actions'}
          </text>
        </g>

        <Card
          x={x}
          y={resultY}
          width={w}
          height={resultH}
          tone={safety === 'unsafe' ? 'fact' : 'plain'}
          strong={safety === 'unsafe'}
        />
        <CardHead
          x={x + 22}
          y={resultY + 22}
          tone={safety === 'unsafe' ? 'fact' : 'plain'}
          shape="circle"
          label="WHEN THE MODEL PROPOSES IT"
        />
        {callLines.map((line, index) => (
          <text key={line} x={x + 22} y={callTop + index * LINE} className="fig-mono">
            {line}
          </text>
        ))}
        <text x={x + 22} y={headlineTop} className="fig-mono" style={ink('var(--accent-b-ink)')}>
          {headline}
        </text>
        {resultLines.map((line, index) => (
          <text key={line} x={x + 22} y={explanationTop + index * LINE} className="fig-muted">
            {line}
          </text>
        ))}
        {safetyLine ? (
          <text
            x={x + 22}
            y={safetyTop}
            className="fig-muted"
            style={ink(safety === 'unsafe' ? 'var(--accent-b-ink)' : undefined)}
          >
            {safetyLine}
          </text>
        ) : null}
      </svg>

      <div className="fig__controls">
        <button type="button" className="fig-btn fig-btn--primary" onClick={propose}>
          Propose the rollback
        </button>
        {phase === 'pending' ? (
          <>
            <button type="button" className="fig-btn" onClick={() => setPhase('approved')}>
              The human approves
            </button>
            <button type="button" className="fig-btn" onClick={() => setPhase('denied')}>
              The human denies
            </button>
          </>
        ) : null}
        <button type="button" className="fig-btn fig-btn--quiet" onClick={reset}>
          Start over
        </button>
      </div>

      <p className="fig__live" aria-live="polite">
        {phase === 'bypassed'
          ? 'A high risk action ran and nothing asked a human. The simulator has no opinion about that.'
          : ''}
      </p>
    </div>
  )
}
