/**
 * Break a sentence into lines that fit a given pixel width.
 *
 * SVG has no text wrapping, so figures that draw prose have to do it themselves. The character
 * width is an estimate for the body font at the size figures use; it errs on the wide side so
 * lines stay inside their box rather than running past its edge.
 */
const CHAR_PX = 7.9

export function wrapText(text, availablePx, maxLines = 3) {
  const maxChars = Math.max(12, Math.floor(availablePx / CHAR_PX))
  const lines = []
  let line = ''

  for (const word of text.split(' ')) {
    const candidate = line ? `${line} ${word}` : word
    if (candidate.length <= maxChars) {
      line = candidate
      continue
    }
    if (line) lines.push(line)

    // A single identifier can be longer than the line. Break it rather than let it run off the
    // edge of its box.
    let overflow = word
    while (overflow.length > maxChars) {
      lines.push(overflow.slice(0, maxChars))
      overflow = overflow.slice(maxChars)
    }
    line = overflow
  }
  if (line) lines.push(line)

  return lines.slice(0, maxLines)
}
