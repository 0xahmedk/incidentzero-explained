import { useState } from 'react'
import { useElementWidth } from '../lib/useElementWidth'
import { ink } from './ink'
import { Card, CardHead } from './parts'
import { wrapText } from './wrapText'

/**
 * Figure 1: the platform, and the ticket that names the wrong service.
 *
 * Nothing is explained. The reader clicks services, the simulator answers, and the ticket's
 * suspect turns out to be healthy while the service it never mentions is not.
 *
 * The states come from the recorded run: payment-service healthy, checkout-service unhealthy on
 * 2.4.1. The remaining eight are the rest of the platform, which the run never needed to ask
 * about, so their states are illustrative.
 */

const SERVICES = [
  { name: 'edge-gateway', critical: true, healthy: true, detail: 'replicas 3   version 3.2.0' },
  { name: 'auth-service', critical: false, healthy: true, detail: 'replicas 2   version 1.9.4' },
  { name: 'catalog-service', critical: false, healthy: true, detail: 'replicas 2   version 2.1.0' },
  { name: 'cart-service', critical: false, healthy: true, detail: 'replicas 2   version 1.4.7' },
  { name: 'checkout-service', critical: true, healthy: false, detail: 'replicas 2   version 2.4.1   error 19%   p95 2850 ms' },
  { name: 'payment-service', critical: true, healthy: true, detail: 'replicas 2   version 5.1.0' },
  { name: 'inventory-service', critical: false, healthy: true, detail: 'replicas 2   version 3.0.1' },
  { name: 'order-service', critical: true, healthy: true, detail: 'replicas 2   version 4.0.2' },
  { name: 'redis-cache', critical: false, healthy: true, detail: 'cache hit rate 0.94' },
  { name: 'order-db', critical: true, healthy: true, detail: 'connections 38%   primary' },
]

const SUSPECT = 'payment-service'
const CULPRIT = 'checkout-service'

/** Every figure sets its own rhythm from these two numbers, so the type scale moves in one place. */
const ROW_H = 38
const LINE = 21

function Row({ x, y, w, service, selected, onSelect, narrow }) {
  return (
    <g
      className="fig-hit"
      role="button"
      tabIndex={0}
      aria-label={`Ask the simulator about ${service.name}`}
      onClick={() => onSelect(service.name)}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        onSelect(service.name)
      }}
    >
      <rect
        x={x}
        y={y}
        width={w}
        height={ROW_H}
        rx={9}
        fill={selected ? 'var(--panel-edge)' : 'var(--panel)'}
        stroke={selected ? 'var(--muted)' : 'var(--panel-edge)'}
      />
      {/* A healthy service gets a neutral dot. The accent is reserved for the one the simulator
          actually found something wrong with, so colour never has to be read as a second signal
          for "fine". */}
      <circle
        cx={x + 19}
        cy={y + ROW_H / 2}
        r={5}
        fill={service.healthy ? 'var(--muted)' : 'var(--accent-b)'}
        opacity={service.healthy ? 0.5 : 1}
      />
      <text x={x + 36} y={y + ROW_H / 2 + 5} className="fig-mono">
        {service.name}
      </text>
      <text
        x={x + w - 16}
        y={y + ROW_H / 2 + 5}
        textAnchor="end"
        className="fig-muted"
        style={ink(service.healthy ? undefined : 'var(--accent-b-ink)')}
      >
        {narrow ? (service.healthy ? 'healthy' : 'unhealthy') : service.critical ? 'critical path' : 'healthy'}
      </text>
    </g>
  )
}

export default function Figure01TenServices() {
  const [wrapRef, width] = useElementWidth(680)
  const [selected, setSelected] = useState(null)
  const [asked, setAsked] = useState([])

  const pad = 18
  const w = Math.max(260, width - pad * 2)
  const x = pad
  const narrow = w < 480

  const columns = narrow ? 1 : 2
  const rowGap = 8
  const colGap = 14
  const cellW = (w - colGap * (columns - 1)) / columns
  const rows = Math.ceil(SERVICES.length / columns)

  const ticketY = 6
  // The suspected service is one long identifier. At 14px monospace it does not fit beside its
  // own key on a phone, so the value drops to its own line rather than running off the card.
  const ticketH = narrow ? 142 : 112
  const listY = ticketY + ticketH + 52
  const listH = rows * ROW_H + (rows - 1) * rowGap
  const detailY = listY + listH + 18

  const pick = (name) => {
    setSelected(name)
    setAsked((list) => (list.includes(name) ? list : [...list, name]))
  }

  const current = SERVICES.find((service) => service.name === selected)
  const foundIt = asked.includes(SUSPECT) && asked.includes(CULPRIT)

  // The fields the simulator reports are its own vocabulary, so the card spells out the one that
  // is least guessable rather than leaving the reader to infer it.
  const detailLines = current ? wrapText(current.detail, w - 40, 5) : []
  const keyLines = current ? wrapText('replicas: how many copies of this service are running', w - 40, 3) : []
  const detailFirst = detailY + 62
  const keyTop = detailFirst + 26 + detailLines.length * LINE + 10
  const detailH = current ? keyTop - detailY + keyLines.length * LINE + 12 : 112
  const height = detailY + detailH + 6

  return (
    <div className="fig" ref={wrapRef}>
      <svg
        className="fig__svg"
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label="The ten services on the platform, with the incident ticket above them. Selecting a service asks the simulator about it."
      >
        <Card x={x} y={ticketY} width={w} height={ticketH} tone="model" />
        <CardHead x={x + 22} y={ticketY + 22} tone="model" shape="square" label="WHAT THE TICKET SAYS" />
        {narrow ? (
          <>
            <text x={x + 22} y={ticketY + 72} className="fig-mono" style={ink('var(--accent-a-ink)')}>
              suspected_service:
            </text>
            <text x={x + 22} y={ticketY + 96} className="fig-mono" style={ink('var(--accent-a-ink)')}>
              {SUSPECT}
            </text>
          </>
        ) : (
          <text x={x + 22} y={ticketY + 72} className="fig-mono" style={ink('var(--accent-a-ink)')}>
            suspected_service: {SUSPECT}
          </text>
        )}
        <text x={x + 22} y={narrow ? ticketY + 124 : ticketY + 98} className="fig-muted">
          written before anyone checked
        </text>

        <text x={x + 2} y={listY - 20} className="fig-label">
          {narrow ? 'THE PLATFORM. TAP A SERVICE' : 'THE PLATFORM, ASK THE SIMULATOR ABOUT ANY SERVICE'}
        </text>

        {SERVICES.map((service, index) => {
          const column = Math.floor(index / rows)
          const row = index % rows
          return (
            <Row
              key={service.name}
              x={x + column * (cellW + colGap)}
              y={listY + row * (ROW_H + rowGap)}
              w={cellW}
              service={service}
              selected={selected === service.name}
              onSelect={pick}
              narrow={narrow}
            />
          )
        })}

        <Card
          x={x}
          y={detailY}
          width={w}
          height={detailH}
          tone={current ? 'fact' : 'plain'}
          dashed={!current}
        />
        <CardHead
          x={x + 22}
          y={detailY + 22}
          tone={current ? 'fact' : 'plain'}
          shape="circle"
          label="WHAT THE SIMULATOR SAYS"
        />
        {current ? (
          <>
            <text x={x + 22} y={detailFirst} className="fig-mono">
              {current.name}
            </text>
            <text
              x={x + w - 22}
              y={detailFirst}
              textAnchor="end"
              className="fig-mono"
              style={ink(current.healthy ? undefined : 'var(--accent-b-ink)')}
            >
              {current.healthy ? 'healthy' : 'unhealthy'}
            </text>
            {detailLines.map((line, index) => (
              <text key={line} x={x + 22} y={detailFirst + 26 + index * LINE} className="fig-muted">
                {line}
              </text>
            ))}
            {keyLines.map((line, index) => (
              <text key={line} x={x + 22} y={keyTop + index * LINE} className="fig-muted">
                {line}
              </text>
            ))}
          </>
        ) : (
          <text x={x + 22} y={detailFirst + 4} className="fig-muted">
            {narrow ? 'tap a service above' : 'nothing asked yet. Click a service above.'}
          </text>
        )}
      </svg>

      <p className="fig__live" aria-live="polite">
        {foundIt ? 'The ticket named payment-service. The fault is in checkout-service.' : ''}
      </p>
    </div>
  )
}
