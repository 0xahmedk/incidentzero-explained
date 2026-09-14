import { useEffect, useRef, useState } from 'react'

/**
 * Tracks whether an element is on screen, so an animated figure can pause its loop when the
 * reader scrolls past it. Pass primitives rather than an options object so the effect does not
 * re-subscribe on every render.
 */
export function useInView({ threshold = 0, rootMargin = '120px' } = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold, rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold, rootMargin])

  return [ref, inView]
}
