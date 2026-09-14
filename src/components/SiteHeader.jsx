import { useRef } from 'react'
import { SECTIONS, SECTION_IDS } from '../content/sections'
import { useReadingPosition } from '../lib/useReadingPosition'
import ThemeToggle from './ThemeToggle'

export default function SiteHeader() {
  const { progress, activeId } = useReadingPosition(SECTION_IDS)
  const navRef = useRef(null)

  // Keep the chip list centred on the tapped section without scrolling the page itself. The
  // anchor still performs the navigation; this only tidies the nav behind it.
  const onNavClick = (event) => {
    const nav = navRef.current
    const chip = event.currentTarget
    if (!nav || !chip) return
    nav.scrollTo({
      left: chip.offsetLeft - (nav.clientWidth - chip.clientWidth) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="site-header__brand" href="#top">
          <svg
            className="site-header__brand-mark"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            aria-hidden="true"
            focusable="false"
          >
            <rect x="1" y="3" width="7" height="7" rx="1.5" fill="var(--accent-a)" />
            <circle cx="12.5" cy="11.5" r="3.5" fill="var(--accent-b)" />
          </svg>
          <span className="site-header__brand-text">IncidentZero explained</span>
        </a>

        <nav className="site-nav" aria-label="Sections" ref={navRef}>
          <ul className="site-nav__list">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a
                  className="site-nav__link"
                  href={`#${section.id}`}
                  aria-current={activeId === section.id ? 'true' : undefined}
                  onClick={onNavClick}
                >
                  <span className="site-nav__index">{section.number}</span>
                  {section.term}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="theme-slot">
          <ThemeToggle />
        </div>
      </div>

      <div
        className="site-header__progress"
        style={{ transform: `scaleX(${progress})` }}
        role="presentation"
      />
    </header>
  )
}
