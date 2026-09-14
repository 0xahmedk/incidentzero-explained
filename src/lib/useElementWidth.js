import { useEffect, useRef, useState } from 'react'

/**
 * Measures an element's content width.
 *
 * Figures need this because an SVG with a fixed viewBox scales its text along with everything
 * else, which makes labels unreadable on a phone. Measuring lets a figure set its own viewBox to
 * the width it is actually being drawn at, so one unit stays one CSS pixel and the type stays the
 * size it was designed at.
 */
export function useElementWidth(fallback = 680) {
  const ref = useRef(null)
  const [width, setWidth] = useState(fallback)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const measure = () => setWidth(node.clientWidth || fallback)

    measure()
    // A viewport resize changes the width even when the element's own box observer is throttled
    // or unavailable, so both paths are wired up.
    window.addEventListener('resize', measure)

    if (typeof ResizeObserver === 'undefined') {
      return () => window.removeEventListener('resize', measure)
    }

    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => {
      window.removeEventListener('resize', measure)
      observer.disconnect()
    }
  }, [fallback])

  return [ref, width]
}
