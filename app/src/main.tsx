import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/noto-serif/400.css'
import '@fontsource/noto-serif/600.css'
import './index.css'
import App from './App.tsx'
import { enableSpeech, scorePronunciation } from './lib/asr'

// dev-only hook so the scorer can be exercised from the console without a microphone
if (import.meta.env.DEV) Object.assign(window, { __grc: { enableSpeech, scorePronunciation } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
