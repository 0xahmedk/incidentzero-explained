/**
 * Fill for text inside a figure, applied as an inline style rather than a `fill` attribute.
 *
 * A presentation attribute loses to any stylesheet rule, and the figure text classes all declare
 * a default fill. So an override has to be inline for it to have any effect at all. Without
 * this, a chip that paints its own dark background renders its label in the page's dark text
 * colour, which is to say invisibly.
 */
export function ink(value) {
  return value ? { fill: value } : undefined
}
