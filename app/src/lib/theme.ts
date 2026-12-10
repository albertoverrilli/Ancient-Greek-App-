/**
 * Appearance: one style, dark by default, with an optional light ("paper")
 * scheme or one that follows the system. Applied as data-scheme on <html>,
 * which the CSS keys off. index.html applies the saved choice before the
 * first paint so the page never flashes the wrong scheme.
 */
import { useSyncExternalStore } from 'react'

export type Scheme = 'auto' | 'light' | 'dark'
export interface Theme {
  scheme: Scheme
}

// v3: the single "Modern Thought" style; earlier keys held a style choice that no longer exists
const KEY = 'grc.theme.v3'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

let theme: Theme = read()

function read(): Theme {
  try {
    const t = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { scheme: ['auto', 'light'].includes(t.scheme) ? t.scheme : 'dark' }
  } catch {
    return { scheme: 'dark' }
  }
}

/** Toolbar colour for the browser / Android status bar: the page background. */
const BAR = { light: '#f4f4f4', dark: '#000000' }

function apply() {
  const dark = theme.scheme === 'dark' || (theme.scheme === 'auto' && media.matches)
  const html = document.documentElement
  html.dataset.scheme = dark ? 'dark' : 'light'
  html.style.colorScheme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[dark ? 'dark' : 'light'])
}

export function setTheme(patch: Partial<Theme>) {
  theme = { ...theme, ...patch }
  localStorage.setItem(KEY, JSON.stringify(theme))
  apply()
  listeners.forEach((l) => l())
}

media.addEventListener('change', () => {
  if (theme.scheme === 'auto') apply()
})
apply()

export const useTheme = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => theme,
  )
