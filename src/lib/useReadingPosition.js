import { useEffect, useState } from 'react'

/**
 * One scroll listener for the whole page, throttled to a frame, reporting how far through the
 * document the reader is and which section heading they have most recently passed.
 *
 * `sectionIds` is expected to be a module constant so the effect does not re-subscribe.
 */
export function useReadingPosition(sectionIds, offset = 96) {
  const [progress, setProgress] = useState(0)
  const [activeId, setActiveId] = useState(sectionIds[0] ?? null)

  useEffect(() => {
    let frame = 0

    const measure = () => {
      frame = 0

      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      const scrolled = window.scrollY
      setProgress(scrollable > 0 ? Math.min(1, Math.max(0, scrolled / scrollable)) : 0)

      let current = sectionIds[0] ?? null
      for (const id of sectionIds) {
        const element = document.getElementById(id)
        if (!element) continue
        if (element.getBoundingClientRect().top - offset > 0) break
        current = id
      }
      setActiveId(current)
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [sectionIds, offset])

  return { progress, activeId }
}
