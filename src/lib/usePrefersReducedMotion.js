import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function read() {
  return typeof window !== 'undefined' && window.matchMedia(QUERY).matches
}

/**
 * Every animated figure on this page must consult this hook and render its settled state when
 * motion is unwanted. The CSS in base.css suppresses transitions and animations globally, but
 * that does not cover anything driven from JavaScript, such as a canvas loop or a timer.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(read)

  useEffect(() => {
    const query = window.matchMedia(QUERY)
    const onChange = (event) => setReduced(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return reduced
}
