import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/noto-serif/400.css'
import '@fontsource/noto-serif/600.css'
import './index.css'
import App from './App.tsx'
import { registerSW } from 'virtual:pwa-register'
import { enableSpeech, scorePronunciation } from './lib/asr'

// The offline cache serves the previous version first; when a new version has
// downloaded and taken over, reload once so updates show up straight away.
registerSW({ immediate: true })

// dev-only hook so the scorer can be exercised from the console without a microphone
if (import.meta.env.DEV) Object.assign(window, { __grc: { enableSpeech, scorePronunciation } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
