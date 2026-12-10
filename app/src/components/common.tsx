import { useEffect, useState, type ReactNode } from 'react'
import { playText, playUrl } from '../lib/audio'
import { pronounce } from '../lib/erasmian'
import { glossesFor } from '../lib/glosses'
import { transliterate } from '../lib/translit'
import { sourcesFor, type Cite } from '../data/sources'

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
      {label && <span>{label}</span>}
    </button>
  )
}

/**
 * A Greek string's meanings (always shown), with its Latin-alphabet spelling,
 * English respelling and IPA behind a button, so the learner tries to read the
 * Greek first. Pass gloss={false} where the meaning is already shown.
 */
export function PronHint({ text, show = true, gloss = true }: { text: string; show?: boolean; gloss?: boolean }) {
  const [open, setOpen] = useState(false)
  if (!show) return null
  const p = pronounce(text)
  const senses = gloss ? glossesFor(text) : []
  return (
    <div className="pron">
      {senses.length > 0 && (
        <span className="senses">
          {senses.map((s) => (
            <span key={s} className="sense">
              {s}
            </span>
          ))}
        </span>
      )}
      {open ? (
        <span className="pron-open">
          <span className="translit" title="Latin-alphabet spelling">
            {transliterate(text)}
          </span>
          <span className="respell">{p.respell}</span>
          <span className="ipa">/{p.ipa}/</span>
        </span>
      ) : (
        <button className="reveal" onClick={() => setOpen(true)} aria-label={`Show how ${text} is spelt and pronounced`}>
          Spelling &amp; pronunciation
        </button>
      )}
    </div>
  )
}

/**
 * Where a word is found: ancient passages on one line, later philosophers who
 * take up the same Greek word on the next. Each line scrolls sideways, so a
 * word with many citations stays two rows tall.
 */
export function Sources({ text }: { text: string }) {
  const src = sourcesFor(text)
  if (!src) return null
  const row = (label: string, cites: Cite[], empty: string) => (
    <div className="src-row">
      <span className="src-label">{label}</span>
      {cites.length === 0 ? (
        <span className="src-none">{empty}</span>
      ) : (
        <ol className="src-strip" tabIndex={0} aria-label={label}>
          {cites.map(([who, where, ctx]) => (
            <li key={who + where} className="src-card">
              <span className="src-who">{who}</span>
              <span className="src-where">{where}</span>
              <span className="src-ctx">{ctx}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
  return (
    <div className="sources">
      {row('Ancient', src.ancient, '')}
      {row('Taken up by', src.later, 'No later philosopher builds on the Greek word itself.')}
    </div>
  )
}

export type Verdict = 'good' | 'close' | 'off'
const VERDICT_WORD: Record<Verdict, string> = { good: 'good', close: 'close', off: 'needs work' }

/**
 * The word as a structuralist figure: the word on a rule, a line dropping to
 * each syllable (stressed one marked), and a bracket under each syllable
 * fanning out to its sounds in IPA. Pass `verdicts` (one per sound, in order)
 * to mark each sound after it has been scored. With `full={false}` only the
 * word and its syllables are drawn.
 */
export function Schema({
  text,
  verdicts,
  full = true,
  pron = true,
  play,
}: {
  text: string
  verdicts?: (Verdict | undefined)[]
  full?: boolean
  /** false: draw only the word and its syllables in Greek, with no spelling or sounds */
  pron?: boolean
  play?: ReactNode
}) {
  const p = pronounce(text)
  // index of each syllable's first sound in the flat list the verdicts follow
  const starts: number[][] = []
  let at = 0
  for (const w of p.words) {
    starts.push(w.syllables.map((syl) => (at += syl.units.length) - syl.units.length))
  }
  return (
    <figure className={`schema ${verdicts ? 'scored' : ''} ${pron ? '' : 'no-pron'}`}>
      <div className="schema-head">
        <span className="schema-word greek" lang="grc">
          {text}
        </span>
        {play}
      </div>
      <div className="schema-tree" aria-label={pron ? `Pronounced ${p.respell}, /${p.ipa}/` : undefined}>
        {p.words.map((w, wi) => (
          <div key={wi} className="schema-w" aria-hidden="true">
            {w.syllables.map((syl, si) => (
              <div key={si} className={`syl ${syl.stressed && w.syllables.length > 1 ? 'stressed' : ''}`}>
                <span className="syl-g greek">{syl.units.map((u) => u.greek).join('') || '‘'}</span>
                {pron && <span className="syl-r">{syl.respell}</span>}
                {pron && full && (
                  <span className="syl-units">
                    {syl.units.map((u, ui) => {
                      const v = verdicts?.[starts[wi][si] + ui]
                      return (
                        <span key={ui} className={`u ${v ?? ''}`} title={v ? `/${u.ipa}/ ${VERDICT_WORD[v]}` : `/${u.ipa}/`}>
                          <span className="u-g greek">{u.greek || (u.ipa === 'h' ? '‘' : '·')}</span>
                          <span className="u-i ipa">{u.ipa}</span>
                        </span>
                      )
                    })}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      {pron && (
        <figcaption>
          <span className="translit">{transliterate(text)}</span> <span className="ipa">/{p.ipa}/</span>
        </figcaption>
      )}
    </figure>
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
