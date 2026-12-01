import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// EB Garamond for text and Greek (only the scripts we use); Noto Serif covers IPA symbols
import '@fontsource/eb-garamond/latin-400.css'
import '@fontsource/eb-garamond/latin-400-italic.css'
import '@fontsource/eb-garamond/latin-500.css'
import '@fontsource/eb-garamond/latin-600.css'
import '@fontsource/eb-garamond/latin-ext-400.css'
import '@fontsource/eb-garamond/greek-400.css'
import '@fontsource/eb-garamond/greek-500.css'
import '@fontsource/eb-garamond/greek-ext-400.css'
import '@fontsource/eb-garamond/greek-ext-500.css'
import '@fontsource/noto-serif/400.css'
import './lib/theme'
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
