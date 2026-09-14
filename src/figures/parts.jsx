import { ink } from './ink'

/**
 * The pieces every figure builds its cards out of.
 *
 * A card is outlined all the way round in its accent and tinted with that accent, rather than
 * wearing a stripe down one side. A stripe is decoration: it says nothing, and it is the single
 * most recognisable tell of a diagram nobody drew on purpose. A full outline reads as a container,
 * and the tint is what lets a reader sort the blue cards from the orange ones at a glance without
 * reading a word of either.
 *
 * Which accent a card carries is not a free choice. Blue is what the model said, orange is what
 * the machine established, and a card that is neither stays on the page's panel grey. That rule is
 * the whole subject of the page, so the cards obey it too.
 */

/** Card padding, and the height of the marker-and-name row at the top of a card. */
export const CARD_PAD = 20
export const CARD_HEAD = 32

const ACCENT = {
  model: 'var(--accent-a)',
  fact: 'var(--accent-b)',
  plain: 'var(--muted)',
}

/**
 * A pill that inverts when it is the selected one: a solid fill with the page background as its
 * text colour.
 *
 * This lives in one place because the inversion is easy to get wrong and impossible to see when
 * you do. Painting the fill and the text colour from two separate decisions is what produced a
 * white label on a white pill. Here they are one decision.
 */
export function Chip({ x, y, width, height, radius = 5, selected, label }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={radius}
        fill={selected ? 'var(--fg)' : 'transparent'}
        stroke={selected ? 'var(--fg)' : 'var(--panel-edge)'}
      />
      <text
        x={x + width / 2}
        y={y + height / 2 + 5}
        textAnchor="middle"
        className="fig-mono"
        style={ink(selected ? 'var(--bg)' : 'var(--muted)')}
      >
        {label}
      </text>
    </g>
  )
}

/**
 * A card. `tone` picks the accent, `strong` deepens the tint for a card that is currently the
 * one being talked about, and `dashed` marks a card that is not in play.
 */
export function Card({ x, y, width, height, tone = 'plain', radius = 14, dashed = false, strong = false }) {
  const fill =
    tone === 'plain'
      ? strong
        ? 'var(--panel-edge)'
        : 'var(--panel)'
      : strong
        ? tone === 'model'
          ? 'var(--accent-a-wash-strong)'
          : 'var(--accent-b-wash-strong)'
        : tone === 'model'
          ? 'var(--accent-a-wash)'
          : 'var(--accent-b-wash)'

  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={radius}
      fill={fill}
      stroke={tone === 'plain' ? 'var(--panel-edge)' : ACCENT[tone]}
      strokeWidth={tone === 'plain' ? 1 : 1.5}
      strokeDasharray={dashed ? '5 5' : undefined}
    />
  )
}

/**
 * The marker and the name that head a card. The shape is what carries the meaning, so it is drawn
 * large enough to see without hunting: a square is something the model said, a circle is something
 * the machine established. At (x, y) the marker's top-left corner sits; the name shares its middle.
 */
export function CardHead({ x, y, tone = 'plain', shape = 'square', label }) {
  const accent = ACCENT[tone]
  const mid = y + 7

  return (
    <g>
      {shape === 'square' ? (
        <rect x={x} y={y} width={14} height={14} rx={3} fill={accent} />
      ) : (
        <circle cx={x + 7} cy={mid} r={7} fill={accent} />
      )}
      <text x={x + 26} y={mid + 4} className="fig-label">
        {label}
      </text>
    </g>
  )
}
