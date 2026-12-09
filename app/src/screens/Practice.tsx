import { useMemo, useState } from 'react'
import { Session, type Step } from '../components/Session'
import type { Tag } from '../data/vocab'
import { reviewCard, useProgress } from '../lib/progress'
import { eligibleWords, pickReviewWords, reviewSteps, type QuizMode, type ReviewOptions } from '../lib/steps'
import { clearSession, loadSession, positionText, REVIEW_KEY, useSessionsVersion, type SavedSession } from '../lib/savedSessions'

const TAGS: { tag: Tag; label: string }[] = [
  { tag: 'heidegger', label: 'Heidegger' },
  { tag: 'presocratic', label: 'Presocratics' },
  { tag: 'plato', label: 'Plato' },
  { tag: 'aristotle', label: 'Aristotle' },
  { tag: 'stoic', label: 'Stoics' },
  { tag: 'epicurean', label: 'Epicureans' },
  { tag: 'plotinus', label: 'Plotinus' },
  { tag: 'sceptic', label: 'Sceptics' },
]
/** Modern philosophers who think through the Greek words themselves. */
const MODERN: { tag: Tag; label: string }[] = [
  { tag: 'nietzsche', label: 'Nietzsche' },
  { tag: 'arendt', label: 'Arendt' },
  { tag: 'gadamer', label: 'Gadamer' },
  { tag: 'foucault', label: 'Foucault' },
  { tag: 'derrida', label: 'Derrida' },
  { tag: 'agamben', label: 'Agamben' },
]

const OPTS_KEY = 'grc.reviewOptions'
const defaults: ReviewOptions = { tags: ['heidegger'], maxTier: 2, newPerSession: 5, mode: 'gloss', speak: true }

export function Practice({ onImmersive }: { onImmersive: (on: boolean) => void }) {
  const progress = useProgress()
  useSessionsVersion() // show a review saved on another device as it arrives
  const [opts, setOpts] = useState<ReviewOptions>(() => ({ ...defaults, ...JSON.parse(localStorage.getItem(OPTS_KEY) ?? '{}') }))
  const [steps, setSteps] = useState<Step[] | null>(null)
  const [resume, setResume] = useState<SavedSession | null>(null)
  const update = (o: Partial<ReviewOptions>) => {
    const next = { ...opts, ...o }
    setOpts(next)
    localStorage.setItem(OPTS_KEY, JSON.stringify(next))
  }

  const pool = useMemo(() => eligibleWords(opts), [opts])
  const counts = useMemo(() => {
    const now = Date.now()
    const learned = pool.filter((w) => progress.cards[w.g])
    return {
      total: pool.length,
      learned: learned.length,
      due: learned.filter((w) => progress.cards[w.g].due <= now).length,
      strong: learned.filter((w) => progress.cards[w.g].box >= 4).length,
    }
  }, [pool, progress])

  const start = () => {
    const { due, fresh } = pickReviewWords(opts)
    if (due.length + fresh.length === 0) return
    clearSession(REVIEW_KEY)
    setResume(null)
    setSteps(reviewSteps(opts, due, fresh))
    onImmersive(true)
  }
  const saved = steps ? null : loadSession(REVIEW_KEY)
  const resumeSaved = () => {
    setResume(saved)
    setSteps([])
    onImmersive(true)
  }
  const close = () => {
    setSteps(null)
    onImmersive(false)
  }

  if (steps)
    return (
      <Session
        steps={steps}
        title="Review"
        saveKey={REVIEW_KEY}
        resume={resume}
        onExit={close}
        onFinish={(results) => {
          // a word passes if every graded step for it was right first time
          const byWord = new Map<string, { ok: boolean; speak?: number }>()
          for (const r of results) {
            const s = r.step
            const word = s.kind === 'meaning' || s.kind === 'read-pick' ? s.prompt : s.kind === 'meaning-rev' ? s.answer : s.kind === 'speak' ? s.text : null
            if (!word) continue
            const cur = byWord.get(word) ?? { ok: true }
            byWord.set(word, { ok: cur.ok && r.correct, speak: r.speakScore ?? cur.speak })
          }
          byWord.forEach((v, w) => reviewCard(w, v.ok, v.speak))
        }}
      />
    )

  const nothing = counts.due === 0 && counts.learned === counts.total
  return (
    <div className="practice" data-title="Practice">
      <div className="stats">
        <div>
          <strong>{counts.due}</strong>
          <span>due</span>
        </div>
        <div>
          <strong>{counts.learned}</strong>
          <span>of {counts.total} seen</span>
        </div>
        <div>
          <strong>{counts.strong}</strong>
          <span>strong</span>
        </div>
      </div>
      {saved ? (
        <>
          <button className="primary big resume" onClick={resumeSaved}>
            Resume your review · {positionText(saved)}
          </button>
          {!nothing && (
            <button className="link fresh" onClick={start}>
              Start a new session instead
            </button>
          )}
        </>
      ) : (
        <button className="primary big" onClick={start} disabled={nothing}>
          {counts.due > 0 ? `Review ${Math.min(counts.due, 10)} words` : nothing ? 'All caught up' : 'Learn new words'}
        </button>
      )}

      <fieldset>
        <legend>Which vocabulary</legend>
        <div className="chips">
          {TAGS.map(({ tag, label }) => (
            <button
              key={tag}
              className={`chip ${opts.tags.includes(tag) ? 'on' : ''}`}
              onClick={() => update({ tags: opts.tags.includes(tag) ? opts.tags.filter((t) => t !== tag) : [...opts.tags, tag] })}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="chip-group">
          <span>Modern readers</span>
          <div className="chips">
            {MODERN.map(({ tag, label }) => (
            <button
                key={tag}
                className={`chip ${opts.tags.includes(tag) ? 'on' : ''}`}
                onClick={() => update({ tags: opts.tags.includes(tag) ? opts.tags.filter((t) => t !== tag) : [...opts.tags, tag] })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="small">{opts.tags.length === 0 ? 'All sources' : ''}</p>
        <label>
          Depth
          <select value={opts.maxTier} onChange={(e) => update({ maxTier: Number(e.target.value) as 1 | 2 | 3 })}>
            <option value={1}>Core terms only</option>
            <option value={2}>Core + common</option>
            <option value={3}>Everything</option>
          </select>
        </label>
      </fieldset>

      <fieldset>
        <legend>Meaning quiz shows</legend>
        <div className="seg">
          {(
            [
              ['gloss', 'Translation'],
              ['heidegger', "Heidegger's sense"],
              ['definition', 'Definition'],
            ] as [QuizMode, string][]
          ).map(([m, label]) => (
            <button key={m} className={opts.mode === m ? 'on' : ''} onClick={() => update({ mode: m })}>
              {label}
            </button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" checked={opts.speak} onChange={(e) => update({ speak: e.target.checked })} /> Include speaking practice
        </label>
        <label>
          New words per session
          <select value={opts.newPerSession} onChange={(e) => update({ newPerSession: Number(e.target.value) })}>
            {[3, 5, 8, 10].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </fieldset>
    </div>
  )
}
