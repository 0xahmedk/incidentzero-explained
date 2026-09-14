import { useState } from 'react'
import { useElementWidth } from '../lib/useElementWidth'
import { ink } from './ink'
import { Card, CardHead, Chip } from './parts'
import { wrapText } from './wrapText'

/**
 * Figure 8: three things that only went wrong once a real provider and a real human were in the
 * loop, and what the run looks like with each fix removed.
 *
 * The reader turns a fix off and the ending changes. The third one is the closing objection of
 * the whole page, so it is the one to leave switched off.
 *
 * The three failures are the ones recorded while building this. The endings are what each
 * failure produced.
 */

const BUGS = [
  {
    key: 'malformed',
    title: 'a malformed response was retried like a network blip',
    detail: 'the provider rejects the model’s own output with a 400.',
    fix: 'send a different request instead of the same one again',
    ending: 'failed',
    note: 'three identical requests, three identical broken responses, and the run ends there.',
  },
  {
    key: 'clock',
    title: 'a human’s thinking time was charged to the agent’s clock',
    detail: 'two approvals plus nine live calls crossed the 120 second target.',
    fix: 'pause the wall clock while an approval is waiting',
    ending: 'budget_exhausted',
    note: 'the rollback had already succeeded, and the run still died with five requests unspent.',
  },
  {
    key: 'wrapup',
    title: 'a run that had fixed the incident died mid sentence',
    detail: 'the last request went on prose, and nothing was left to verify with.',
    fix: 'let the controller stop asking and wrap the run up',
    ending: 'budget_exhausted',
    note: 'a recovery that already happened is thrown away because the model never asked to close.',
  },
]

const LINE = 21

export default function Figure08Trace() {
  const [wrapRef, width] = useElementWidth(680)
  const [broken, setBroken] = useState([])

  const pad = 18
  const w = Math.max(260, width - pad * 2)
  const x = pad
  const narrow = w < 470

  const toggle = (key) =>
    setBroken((list) => (list.includes(key) ? list.filter((item) => item !== key) : [...list, key]))

  const firstBroken = BUGS.find((bug) => broken.includes(bug.key))
  const ending = firstBroken ? firstBroken.ending : 'resolved'
  const endingNote = firstBroken
    ? firstBroken.note
    : 'verify_recovery passes, the incident closes, and the trace records that the controller was the one who stopped asking.'

  // --- layout ------------------------------------------------------------------------------

  // On a wide screen the fixed/broken chip sits beside the title, so the title only gets what is
  // left. On a phone the chip moves to its own row above the title and the title gets the full
  // width, because a 14 character line cannot hold a sentence.
  const titleW = narrow ? w - 44 : w - 144
  const titleTop = narrow ? 60 : 40

  const placed = []
  let cursor = 42
  for (const bug of BUGS) {
    const titleLines = wrapText(bug.title, titleW, 4)
    const detailLines = wrapText(bug.detail, w - 44, 4)
    const fixLines = wrapText(`fix: ${bug.fix}`, w - 44, 4)
    const height =
      titleTop + titleLines.length * LINE + (detailLines.length + fixLines.length) * LINE + 30
    placed.push({ bug, titleLines, detailLines, fixLines, y: cursor, height })
    cursor += height + 10
  }

  const endingLines = wrapText(endingNote, w - 44, 6)
  const endingY = cursor + 8
  const endingH = 92 + endingLines.length * LINE + 18
  const height = endingY + endingH + 6

  return (
    <div className="fig" ref={wrapRef}>
      <svg
        className="fig__svg"
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={`Three live run failures, with ${broken.length} currently in place. The run ends ${ending}.`}
      >
        <text x={x + 2} y={30} className="fig-label">
          {narrow ? 'TURN A FIX OFF' : 'TURN A FIX OFF AND WATCH THE ENDING'}
        </text>

        {placed.map(({ bug, titleLines, detailLines, fixLines, y, height: cardH }) => {
          const detailTop = y + titleTop + titleLines.length * LINE + 8
          const fixTop = detailTop + detailLines.length * LINE + 12
          const isBroken = broken.includes(bug.key)
          return (
            <g
              key={bug.key}
              className="fig-hit"
              role="button"
              tabIndex={0}
              aria-pressed={isBroken}
              aria-label={`${bug.title}. ${isBroken ? 'Fix removed' : 'Fixed'}. Activate to toggle.`}
              onClick={() => toggle(bug.key)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                toggle(bug.key)
              }}
            >
              <Card
                x={x}
                y={y}
                width={w}
                height={cardH}
                radius={12}
                tone={isBroken ? 'fact' : 'plain'}
                strong={isBroken}
              />
              <Chip
                x={x + w - 112}
                y={y + 16}
                width={92}
                height={28}
                radius={8}
                selected={!isBroken}
                label={isBroken ? 'broken' : 'fixed'}
              />
              {titleLines.map((line, lineIndex) => (
                <text key={line} x={x + 22} y={y + titleTop + lineIndex * LINE} className="fig-body">
                  {line}
                </text>
              ))}
              {detailLines.map((line, lineIndex) => (
                <text key={line} x={x + 22} y={detailTop + lineIndex * LINE} className="fig-muted">
                  {line}
                </text>
              ))}
              {fixLines.map((line, lineIndex) => (
                <text
                  key={line}
                  x={x + 22}
                  y={fixTop + lineIndex * LINE}
                  className="fig-mono"
                  style={ink(isBroken ? 'var(--muted)' : 'var(--accent-b-ink)')}
                >
                  {line}
                </text>
              ))}
            </g>
          )
        })}

        <Card
          x={x}
          y={endingY}
          width={w}
          height={endingH}
          tone={firstBroken ? 'fact' : 'plain'}
          strong={!!firstBroken}
        />
        <CardHead
          x={x + 22}
          y={endingY + 22}
          tone={firstBroken ? 'fact' : 'plain'}
          shape={firstBroken ? 'circle' : 'circle'}
          label="HOW THE RUN ENDS"
        />
        <text
          x={x + 22}
          y={endingY + 66}
          className="fig-mono"
          style={ink(firstBroken ? 'var(--accent-b-ink)' : undefined)}
        >
          status: {ending}
        </text>
        {endingLines.map((line, index) => (
          <text key={line} x={x + 22} y={endingY + 92 + index * LINE} className="fig-muted">
            {line}
          </text>
        ))}
      </svg>

      <p className="fig__live" aria-live="polite">
        {firstBroken
          ? `With that fix removed the run ends ${ending}.`
          : 'All three fixed. The controller closes an incident the model never asked it to close.'}
      </p>
    </div>
  )
}
