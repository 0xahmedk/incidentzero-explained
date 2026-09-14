import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'incidentzero-theme'
const THEMES = ['light', 'dark']

function readTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function hasStoredChoice() {
  try {
    return THEMES.includes(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return false
  }
}

/**
 * The theme lives on the root element as a data attribute, set before first paint by an inline
 * script in index.html. Components read it and write it, but never branch on it for styling, so
 * every colour decision stays in CSS.
 */
export function useTheme() {
  const [theme, setThemeState] = useState(readTheme)

  const setTheme = useCallback((next) => {
    document.documentElement.setAttribute('data-theme', next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Private browsing or a blocked storage partition. The theme still applies for this visit.
    }
    setThemeState(next)
  }, [])

  // Until the reader makes an explicit choice, keep following the operating system.
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event) => {
      if (hasStoredChoice()) return
      const next = event.matches ? 'dark' : 'light'
      document.documentElement.setAttribute('data-theme', next)
      setThemeState(next)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return [theme, setTheme]
}
