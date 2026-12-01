import { useState } from 'react'
import { UNITS, type Lesson } from '../data/lessons'
import { Session } from '../components/Session'
import { NAMES, PHRASES, VOCAB } from '../data/vocab'
import { lessonSteps } from '../lib/steps'
import { finishLesson, unlockLesson, useProgress } from '../lib/progress'
import { CheckIcon, Confirm, LockIcon } from '../components/Confirm'

export function Learn({ onImmersive }: { onImmersive: (on: boolean) => void }) {
  const progress = useProgress()
  const [active, setActive] = useState<Lesson | null>(null)
  const [steps, setSteps] = useState<ReturnType<typeof lessonSteps>>([])
  const [asking, setAsking] = useState<Lesson | null>(null)

  const open = (l: Lesson) => {
    setSteps(lessonSteps(l))
    setActive(l)
    onImmersive(true)
  }
  const close = () => {
    setActive(null)
    onImmersive(false)
  }

  if (active)
    return (
      <Session
        steps={steps}
        onExit={close}
        onFinish={(results) => {
          const graded = results.filter((r) => r.step.kind !== 'intro-item')
          const pct = graded.length ? Math.round((100 * graded.filter((r) => r.correct).length) / graded.length) : 100
          finishLesson(active.id, pct, 10 + graded.length)
        }}
      />
    )

  // a lesson is unlocked when the previous one is done (first lesson always open), or when skipped to
  const flat = UNITS.flatMap((u) => u.lessons)
  const before = (l: Lesson) => flat[flat.indexOf(l) - 1]
  const unlocked = (l: Lesson) => {
    const prev = before(l)
    return !prev || prev.id in progress.lessonsDone || l.id in progress.lessonsDone || progress.skipped.includes(l.id)
  }

  return (
    <div className="learn">
      {UNITS.map((u, ui) => (
        <section key={u.id} className="unit">
          <h2>
            <span className="unit-num">Unit {ROMAN[ui]}</span> {u.title}
          </h2>
          <ol className="path">
            {u.lessons.map((l) => {
              const done = l.id in progress.lessonsDone
              const open_ = unlocked(l)
              return (
                <li key={l.id}>
                  <button
                    className={`node ${done ? 'done' : ''} ${open_ ? '' : 'locked'}`}
                    onClick={() => (open_ ? open(l) : setAsking(l))}
                    aria-label={open_ ? undefined : `${l.title} (locked)`}
                  >
                    <span className="node-badge greek">
                      <span className="node-glyph">{l.items[0]?.show.split(' ')[0]}</span>
                      {done && (
                        <span className="node-mark done-mark">
                          <CheckIcon size={13} />
                        </span>
                      )}
                    </span>
                    <span className="node-text">
                      <strong>{l.title}</strong>
                      <span className="small">{done ? `Best ${progress.lessonsDone[l.id]}%` : firstSentence(l.blurb)}</span>
                    </span>
                    {!open_ && (
                      <span className="node-lock" title="Locked: tap to skip ahead">
                        <LockIcon />
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      <section className="unit">
        <h2>
          <span className="unit-num">Unit {ROMAN[UNITS.length]}</span> Philosophical vocabulary
        </h2>
        <p className="small">Continue in the <a href="#practice">Practice</a> tab: spaced review of {VOCAB.length} words, {PHRASES.length} quoted phrases and {NAMES.length} names, starting with Heidegger's core terms.</p>
      </section>
      {asking && (
        <Confirm
          icon={<LockIcon open size={26} />}
          title="Skip ahead?"
          confirm="Unlock and start"
          onCancel={() => setAsking(null)}
          onConfirm={() => {
            const l = asking
            setAsking(null)
            unlockLesson(l.id)
            open(l)
          }}
        >
          <p>
            <strong>{asking.title}</strong> normally opens once you finish <em>{before(asking)?.title}</em>. If you already know the
            earlier material, unlock it now; you can always go back.
          </p>
        </Confirm>
      )}
    </div>
  )
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

const firstSentence = (s: string) => {
  const f = s.split('. ')[0]
  return /[.!?)]$/.test(f) ? f : f + '.'
}
