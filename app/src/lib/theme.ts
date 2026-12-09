/**
 * Appearance: a style (a text-mode "nmtui" terminal look, classic parchment, or
 * plain black and white) and, for the latter two, a light/dark scheme that can
 * follow the system. Applied as attributes on
 * <html>, which the CSS keys off. index.html applies the saved choice before
 * the first paint so the page never flashes the wrong theme.
 */
import { useSyncExternalStore } from 'react'

export type Style = 'nmtui' | 'classic' | 'mono'
export type Scheme = 'auto' | 'light' | 'dark'
export interface Theme {
  style: Style
  scheme: Scheme
}

// v2 made the terminal look the default; a v1 choice of light/dark carries over
const KEY = 'grc.theme.v2'
const OLD_KEY = 'grc.theme.v1'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

let theme: Theme = read()

function read(): Theme {
  try {
    const t = JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY) ?? '{}')
    const saved = localStorage.getItem(KEY) !== null
    const style: Style = saved && (t.style === 'classic' || t.style === 'mono') ? t.style : 'nmtui'
    return { style, scheme: ['light', 'dark'].includes(t.scheme) ? t.scheme : 'auto' }
  } catch {
    return { style: 'nmtui', scheme: 'auto' }
  }
}

/** Toolbar colour for the browser / Android status bar, per style and scheme. */
const BAR: Record<Style, [light: string, dark: string]> = {
  nmtui: ['#0000AA', '#0000AA'],
  classic: ['#f4eee3', '#000000'],
  mono: ['#ffffff', '#000000'],
}

function apply() {
  const dark = theme.scheme === 'dark' || (theme.scheme === 'auto' && media.matches)
  const html = document.documentElement
  html.dataset.style = theme.style
  html.dataset.scheme = dark ? 'dark' : 'light'
  // the terminal look has one palette of its own (grey windows on a blue screen)
  html.style.colorScheme = theme.style === 'nmtui' ? 'light' : dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[theme.style][dark ? 1 : 0])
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
