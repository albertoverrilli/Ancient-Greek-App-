import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// GFS Didot (Greek Font Society) for Greek and headings; Commissioner for the interface;
// Noto Serif covers IPA symbols
import '@fontsource/gfs-didot/greek-400.css'
import '@fontsource/gfs-didot/greek-ext-400.css'
import '@fontsource/gfs-didot/latin-400.css'
import '@fontsource/commissioner/latin-400.css'
import '@fontsource/commissioner/latin-500.css'
import '@fontsource/commissioner/latin-600.css'
import '@fontsource/commissioner/latin-ext-400.css'
import '@fontsource/commissioner/greek-400.css'
import '@fontsource/noto-serif/400.css'
import './lib/theme'
import './index.css'
import App from './App.tsx'
import { Capacitor } from '@capacitor/core'
import { registerSW } from 'virtual:pwa-register'
import { enableSpeech, scorePronunciation } from './lib/asr'

// The offline cache serves the previous version first; when a new version has
// downloaded and taken over, reload once so updates show up straight away.
// Browsers do not reliably look for a new version on their own, so ask on
// start-up, whenever the app comes back into view, and every half hour.
// The Android app ships its files inside the APK, so it needs none of this.
if (!Capacitor.isNativePlatform())
  registerSW({
    immediate: true,
    onRegisteredSW(_url, reg) {
      if (!reg) return
      const check = () => {
        if (navigator.onLine) reg.update().catch(() => {})
      }
      check()
      setInterval(check, 30 * 60 * 1000)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check()
      })
    },
  })

// dev-only hook so the scorer can be exercised from the console without a microphone
if (import.meta.env.DEV) Object.assign(window, { __grc: { enableSpeech, scorePronunciation } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
