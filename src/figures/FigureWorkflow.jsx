import { useElementWidth } from '../lib/useElementWidth'
import { ink } from './ink'

/**
 * The orientation diagram, above section 1.
 *
 * A node graph rather than a paragraph. The controller is the centre of gravity and is the one
 * solid block in the picture, because everything on the page goes through it. The model feeds it
 * from above, a human and the trace hang off either side, and the platform it acts on sits
 * underneath. Arrows carry the only prose, and only two words of it each.
 */

const ICON = 60
const HUB_ICON = 76
const NODE_H = 112

/** Every glyph is drawn in a 24 by 24 box and scaled to fit its node. */
const GLYPHS = {
  model: (
    <>
      <path d="M12 3.5 14 9l5.5 2-5.5 2-2 5.5-2-5.5L4.5 11 10 9z" />
      <path d="M18.5 16.5 19.4 19l2.5.9-2.5.9-.9 2.5" />
    </>
  ),
  controller: (
    <>
      <path d="M12 3 19 6v6c0 4.6-3 7.7-7 9-4-1.3-7-4.4-7-9V6z" />
      <path d="m9 12 2.2 2.2L15.4 10" />
    </>
  ),
  human: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20.5c0-3.7 3.1-6 7-6s7 2.3 7 6" />
    </>
  ),
  trace: (
    <>
      <path d="M5 6.5h14M5 12h14M5 17.5h8" />
    </>
  ),
  gateway: (
    <>
      <path d="M4.5 5v14M9.5 5v14" />
      <path d="M13 12h6.5m-2.6-2.6L19.5 12l-2.6 2.6" />
    </>
  ),
  service: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3.5" />
      <path d="M8.5 9.5h7M8.5 14.5h7" />
    </>
  ),
  cache: (
    <>
      <path d="M12 3.5 3.8 7.5 12 11.5l8.2-4z" />
      <path d="m3.8 12 8.2 4 8.2-4" />
      <path d="m3.8 16.5 8.2 4 8.2-4" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7.5" ry="3" />
      <path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6" />
    </>
  ),
}

function Glyph({ kind, size }) {
  return (
    <g
      transform={`scale(${size / 24})`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {GLYPHS[kind]}
    </g>
  )
}

/**
 * One box in the graph: an icon with its name under it. `solid` inverts the box, which is what
 * makes the controller read as the thing everything passes through.
 */
function Node({ x, y, w, h, kind, label, tone = 'plain', solid = false, dashed = false, icon = ICON, big = false }) {
  const colour = solid ? 'var(--bg)' : tone === 'model' ? 'var(--accent-a)' : tone === 'fact' ? 'var(--accent-b)' : 'var(--muted)'
  const iconY = y + (h - icon - 26) / 2

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={16}
        fill={solid ? 'var(--fg)' : 'var(--panel)'}
        stroke={dashed ? 'var(--hairline)' : solid ? 'var(--fg)' : 'var(--panel-edge)'}
        strokeDasharray={dashed ? '5 5' : undefined}
      />
      <g transform={`translate(${x + w / 2 - icon / 2}, ${iconY})`} style={{ color: colour }}>
        <Glyph kind={kind} size={icon} />
      </g>
      <text
        x={x + w / 2}
        y={y + h - 20}
        textAnchor="middle"
        className={big ? 'fig-node fig-node--lg' : 'fig-node'}
        style={ink(solid ? 'var(--bg)' : undefined)}
      >
        {label}
      </text>
    </g>
  )
}

function Arrow({ x1, y1, x2, y2, both = false }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="var(--muted)"
      markerEnd="url(#wf-head)"
      markerStart={both ? 'url(#wf-head-start)' : undefined}
    />
  )
}

/**
 * A vertical arrow with its label centred across it. The line breaks around the label rather
 * than running past it, which is what lets the label be as wide as the diagram needs instead of
 * as wide as the gap between two nodes.
 */
function VerticalArrow({ x, y1, y2, label, labelY, both = false }) {
  const mid = (y1 + y2) / 2
  const at = labelY ?? mid
  const half = 9

  return (
    <>
      <line x1={x} y1={y1} x2={x} y2={at - half} stroke="var(--muted)" markerStart={both ? 'url(#wf-head-start)' : undefined} />
      <line x1={x} y1={at + half} x2={x} y2={y2} stroke="var(--muted)" markerEnd="url(#wf-head)" />
      <text x={x} y={at + 4} textAnchor="middle" className="fig-tiny">
        {label}
      </text>
    </>
  )
}

export default function FigureWorkflow() {
  const [wrapRef, width] = useElementWidth(880)

  const pad = 18
  const w = Math.max(260, width - pad * 2)
  const x = pad
  const narrow = w < 620

  // The platform tiles are the least important thing in the picture, so on a phone they are cut
  // down rather than given the same weight as the controller.
  const PLAT_H = narrow ? 96 : NODE_H
  const PLAT_ICON = narrow ? 48 : ICON
  const GAP = narrow ? 44 : 52

  let height
  let layout

  if (narrow) {
    const modelY = 6
    const hubY = modelY + NODE_H + GAP
    const satY = hubY + NODE_H + GAP
    const gapW = Math.round(w * 0.2)
    const satW = (w - gapW) / 2
    // Room for the satellite sub-labels and for the label on the arrow below them, which needs
    // the line to break either side of it.
    const panelY = satY + NODE_H + 70
    const cellW = (w - 24 - 14) / 2
    const panelH = 26 + PLAT_H * 2 + 14 + 20
    height = panelY + panelH + 6

    layout = {
      model: { x, y: modelY, w, h: NODE_H },
      hub: { x, y: hubY, w, h: NODE_H },
      left: { x, y: satY, w: satW, h: NODE_H },
      right: { x: x + satW + gapW, y: satY, w: satW, h: NODE_H },
      cells: [
        { x: x + 12, y: panelY + 30, w: cellW },
        { x: x + 12 + cellW + 14, y: panelY + 30, w: cellW },
        { x: x + 12, y: panelY + 30 + PLAT_H + 14, w: cellW },
        { x: x + 12 + cellW + 14, y: panelY + 30 + PLAT_H + 14, w: cellW },
      ],
      panel: { x, y: panelY, w, h: panelH },
      arrowX: x + w / 2,
      hubCenter: hubY + NODE_H,
    }
  } else {
    const hubW = Math.min(340, Math.max(250, w * 0.36))
    const satW = Math.min(182, Math.max(140, w * 0.21))
    const midGap = Math.min(58, Math.max(30, w * 0.055))
    const rowW = satW * 2 + hubW + midGap * 2
    const rowX = x + (w - rowW) / 2

    const modelW = 190
    const modelY = 6
    const rowY = modelY + NODE_H + GAP
    // Wider than GAP: the arrow between the two rows carries a label that has to sit clear of
    // both the satellite sub-labels above it and the platform panel below it.
    const panelY = rowY + NODE_H + 60
    const panelH = 26 + NODE_H + 20
    height = panelY + panelH + 6

    const cellW = (w - 24 - 42) / 4
    layout = {
      model: { x: rowX + satW + midGap + (hubW - modelW) / 2, y: modelY, w: modelW, h: NODE_H },
      hub: { x: rowX + satW + midGap, y: rowY, w: hubW, h: NODE_H },
      left: { x: rowX, y: rowY, w: satW, h: NODE_H },
      right: { x: rowX + satW + midGap + hubW + midGap, y: rowY, w: satW, h: NODE_H },
      cells: [0, 1, 2, 3].map((i) => ({ x: x + 12 + i * (cellW + 14), y: panelY + 30, w: cellW })),
      panel: { x, y: panelY, w, h: panelH },
      arrowX: rowX + satW + midGap + hubW / 2,
      hubCenter: rowY + NODE_H,
    }
  }

  const { model, hub, left, right, cells, panel, arrowX, hubCenter } = layout
  const hubMid = hub.y + NODE_H / 2
  const satMid = left.y + NODE_H / 2

  return (
    <div className="fig fig--workflow" ref={wrapRef}>
      <svg
        className="fig__svg"
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label="The controller sits in the middle. The model proposes a tool call to it, it asks a human before risky actions, it writes every step to the trace, and it runs the tools against the simulated platform."
      >
        <defs>
          <marker id="wf-head" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0.8 7 4 0 7.2z" fill="var(--muted)" />
          </marker>
          <marker id="wf-head-start" viewBox="0 0 8 8" refX="1.5" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M8 0.8 1 4l7 3.2z" fill="var(--muted)" />
          </marker>
        </defs>

        <rect
          x={panel.x}
          y={panel.y}
          width={panel.w}
          height={panel.h}
          rx={18}
          fill="none"
          stroke="var(--hairline)"
          strokeDasharray="5 5"
        />
        <text x={panel.x + 16} y={panel.y + 17} className="fig-label">
          THE SIMULATED PLATFORM
        </text>

        <VerticalArrow
          x={arrowX}
          y1={model.y + NODE_H + 6}
          y2={hub.y - 6}
          label="proposes, answers"
          both
        />

        <Node {...model} kind="model" label="the model" tone="model" />

        <Node {...hub} kind="controller" label="the controller" solid icon={HUB_ICON} big />

        {narrow ? (
          <>
            {/* The satellites sit under the hub on a phone rather than beside it, so these two
                branch off the hub's bottom corners instead of running straight down, which would
                leave them starting in empty space. */}
            <Arrow
              x1={hub.x + 16}
              y1={hub.y + NODE_H - 1}
              x2={left.x + left.w / 2}
              y2={left.y - 6}
              both
            />
            <Arrow
              x1={hub.x + hub.w - 16}
              y1={hub.y + NODE_H - 1}
              x2={right.x + right.w / 2}
              y2={right.y - 6}
            />
          </>
        ) : (
          <>
            <Arrow x1={left.x + left.w + 6} y1={satMid} x2={hub.x - 6} y2={hubMid} both />
            <Arrow x1={hub.x + hub.w + 6} y1={hubMid} x2={right.x - 6} y2={satMid} />
          </>
        )}

        <Node {...left} kind="human" label="a human" />
        <Node {...right} kind="trace" label="the trace" />

        <text x={left.x + left.w / 2} y={left.y + left.h + 17} textAnchor="middle" className="fig-tiny">
          risky actions
        </text>
        <text x={right.x + right.w / 2} y={right.y + right.h + 17} textAnchor="middle" className="fig-tiny">
          every step
        </text>

        <VerticalArrow
          x={arrowX}
          y1={hubCenter + 6}
          y2={panel.y - 6}
          label="tool calls, observations"
          // On a phone this arrow runs down the gap between the two satellites, so its label
          // sits at the far end of the run where the full width is free.
          labelY={narrow ? panel.y - 30 : undefined}
          both
        />

        {['gateway', 'service', 'cache', 'database'].map((kind, i) => (
          <Node
            key={kind}
            x={cells[i].x}
            y={cells[i].y}
            w={cells[i].w}
            h={PLAT_H}
            kind={kind}
            label={kind}
            tone="fact"
            icon={PLAT_ICON}
          />
        ))}
      </svg>
    </div>
  )
}
