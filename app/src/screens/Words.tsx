import { useMemo, useState } from 'react'
import { NAMES, PHRASES, VOCAB, type VocabEntry } from '../data/vocab'
import { bareGreek } from '../lib/erasmian'
import { PlayButton, PronHint } from '../components/common'
import { IntroWord } from '../components/Session'
import { SpeakPanel } from '../components/SpeakPanel'

type Tab = 'words' | 'phrases' | 'names'

/** Loose Latin -> Greek so "aletheia" finds ἀλήθεια. */
const LATIN: [RegExp, string][] = [
  [/th/g, 'θ'], [/ph/g, 'φ'], [/ch|kh/g, 'χ'], [/ps/g, 'ψ'], [/ks|x/g, 'ξ'], [/ou/g, 'ου'],
  [/a/g, 'α'], [/b/g, 'β'], [/g/g, 'γ'], [/d/g, 'δ'], [/e/g, '[εη]'], [/z/g, 'ζ'], [/i/g, 'ι'], [/k|c/g, 'κ'],
  [/l/g, 'λ'], [/m/g, 'μ'], [/n/g, 'ν'], [/o/g, '[οω]'], [/p/g, 'π'], [/r/g, 'ρ'], [/s/g, 'σ'], [/t/g, 'τ'],
  [/[uy]/g, 'υ'], [/h/g, ''],
]
function matcher(q: string): (greek: string, en: string) => boolean {
  const s = q.trim().toLowerCase()
  if (!s) return () => true
  const greekQ = bareGreek(s)
  let re: RegExp | null = null
  if (/^[a-z ]+$/.test(s)) {
    let pat = s
    for (const [from, to] of LATIN) pat = pat.replace(from, to)
    try {
      re = new RegExp(pat)
    } catch {
      re = null
    }
  }
  return (greek, en) => {
    const b = bareGreek(greek)
    return b.includes(greekQ) || en.toLowerCase().includes(s) || (re ? re.test(b) : false)
  }
}

export function Words() {
  const [tab, setTab] = useState<Tab>('words')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<VocabEntry | null>(null)
  const [speakText, setSpeakText] = useState<string | null>(null)
  const m = useMemo(() => matcher(q), [q])

  if (open)
    return (
      <div className="detail" data-title={open.g}>
        <button className="back" onClick={() => setOpen(null)}>
          ← All words
        </button>
        <SpeakPanel text={open.g} />
        <IntroWord word={open} bare />
        <p className="small tags">{open.tags.join(' · ')}</p>
      </div>
    )

  return (
    <div className="words" data-title="Glossary">
      <div className="seg">
        {(['words', 'phrases', 'names'] as Tab[]).map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      <input className="search" placeholder="Search Greek, English or transliteration (e.g. aletheia)" value={q} onChange={(e) => setQ(e.target.value)} />

      {tab === 'words' && (
        <ul className="list">
          {VOCAB.filter((w) => m(w.g, w.en + ' ' + (w.h ?? ''))).map((w) => (
            <li key={w.g} onClick={() => setOpen(w)}>
              <span className="greek">{w.g}</span>
              <span className="gloss">{w.en}</span>
              {w.tags.includes('heidegger') && <span className="badge">H</span>}
            </li>
          ))}
        </ul>
      )}

      {tab === 'phrases' && (
        <ul className="list phrases">
          {PHRASES.filter((p) => m(p.g, p.en)).map((p) => (
            <li key={p.g} className="phrase">
              <div className="row">
                <span className="greek">{p.g}</span>
                <PlayButton text={p.g} />
              </div>
              <PronHint text={p.g} gloss={false} />
              <div>
                “{p.en}” <span className="small">({p.source})</span>
              </div>
              {p.note && <div className="small">{p.note}</div>}
              {speakText === p.g ? (
                <SpeakPanel text={p.g} />
              ) : (
                <button className="link" onClick={() => setSpeakText(p.g)}>
                  Practise saying it
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {tab === 'names' && (
        <ul className="list">
          {NAMES.filter((n) => m(n.g, n.en)).map((n) => (
            <li key={n.g}>
              <span className="greek">{n.g}</span>
              <span className="gloss">{n.en}</span>
              <PronHint text={n.g} gloss={false} />
              <PlayButton text={n.g} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
