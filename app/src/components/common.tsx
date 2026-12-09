import { useEffect, useState, type ReactNode } from 'react'
import { playText, playUrl } from '../lib/audio'
import { pronounce } from '../lib/erasmian'
import { glossesFor } from '../lib/glosses'

export function PlayButton({ text, url, label, big, slow }: { text?: string; url?: string; label?: string; big?: boolean; slow?: boolean }) {
  const [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true)
    await (url ? playUrl(url, slow ? 0.7 : 1) : playText(text ?? '', slow ? 0.7 : 1))
    setBusy(false)
  }
  return (
    <button className={`play ${big ? 'play-big' : ''} ${busy ? 'playing' : ''}`} onClick={go} aria-label={label ?? 'Play'}>
      <svg viewBox="0 0 24 24" width={big ? 28 : 18} height={big ? 28 : 18} aria-hidden>
        <path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zm-2.5-8.8v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" />
      </svg>
      {label ? <span>{label}</span> : <span className="tui-only">♪</span>}
    </button>
  )
}

/**
 * IPA + English respelling for a Greek string, with up to three English
 * meanings underneath. Pass gloss={false} where the meaning is already shown.
 */
export function PronHint({ text, show = true, gloss = true }: { text: string; show?: boolean; gloss?: boolean }) {
  if (!show) return null
  const p = pronounce(text)
  const senses = gloss ? glossesFor(text) : []
  return (
    <div className="pron">
      <span className="respell">{p.respell}</span>
      <span className="ipa">/{p.ipa}/</span>
      {senses.length > 0 && (
        <span className="senses">
          {senses.map((s) => (
            <span key={s} className="sense">
              {s}
            </span>
          ))}
        </span>
      )}
    </div>
  )
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="bar">
      <div className="bar-fill" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  )
}

export function Choices({
  options,
  answer,
  onAnswer,
  greek,
  render,
}: {
  options: string[]
  answer: string
  onAnswer: (correct: boolean) => void
  greek?: boolean
  render?: (o: string) => ReactNode
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const pick = (o: string) => {
    setPicked(o)
    onAnswer(o === answer)
  }
  // number keys pick an option, as in a text-mode menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (picked !== null || e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement)?.closest?.('input, textarea, select')) return
      const n = Number(e.key)
      if (n >= 1 && n <= options.length) {
        e.preventDefault()
        pick(options[n - 1])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <div className="choices">
      {options.map((o) => {
        const state = picked === null ? '' : o === answer ? 'right' : o === picked ? 'wrong' : 'dim'
        return (
          <button
            key={o}
            className={`choice ${greek ? 'greek' : ''} ${state}`}
            disabled={picked !== null}
            onClick={() => pick(o)}
          >
            {render ? render(o) : o}
          </button>
        )
      })}
    </div>
  )
}
