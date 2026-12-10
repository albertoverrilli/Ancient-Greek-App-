import { useState } from 'react'
import { UNITS, type Lesson } from '../data/lessons'
import { Session } from '../components/Session'
import { NAMES, PHRASES, VOCAB } from '../data/vocab'
import { lessonSteps } from '../lib/steps'
import { finishLesson, unlockLesson, useProgress } from '../lib/progress'
import { CheckIcon, Confirm, LockIcon } from '../components/Confirm'
import { clearSession, lessonKey, loadSession, positionText, useSessionsVersion, type SavedSession } from '../lib/savedSessions'

export function Learn({ onImmersive }: { onImmersive: (on: boolean) => void }) {
  const progress = useProgress()
  useSessionsVersion() // show places saved on other devices as they arrive
  const [active, setActive] = useState<Lesson | null>(null)
  const [steps, setSteps] = useState<ReturnType<typeof lessonSteps>>([])
  const [asking, setAsking] = useState<Lesson | null>(null)
  const [resumeAsk, setResumeAsk] = useState<{ lesson: Lesson; saved: SavedSession } | null>(null)
  const [resume, setResume] = useState<SavedSession | null>(null)

  const start = (l: Lesson, saved: SavedSession | null) => {
    setSteps(saved ? [] : lessonSteps(l))
    setResume(saved)
    setActive(l)
    onImmersive(true)
  }
  /** Open a lesson, offering to pick up where you left off if it was left part-way. */
  const open = (l: Lesson) => {
    const saved = loadSession(lessonKey(l.id))
    if (saved) setResumeAsk({ lesson: l, saved })
    else start(l, null)
  }
  const close = () => {
    setActive(null)
    onImmersive(false)
  }

  if (active)
    return (
      <Session
        steps={steps}
        title={active.title}
        saveKey={lessonKey(active.id)}
        resume={resume}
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

  // the first open lesson not yet done is "where you are"
  const current = flat.find((l) => unlocked(l) && !(l.id in progress.lessonsDone))

  return (
    <div className="learn">
      {UNITS.map((u, ui) => (
        <section key={u.id} className="unit">
          <h2>
            <span className="unit-num">Unit {ROMAN[ui]}</span>
            <span className="unit-title">{u.title}</span>
          </h2>
          <ol className="path">
            {u.lessons.map((l, li) => {
              const done = l.id in progress.lessonsDone
              const open_ = unlocked(l)
              const saved = open_ ? loadSession(lessonKey(l.id)) : null
              return (
                <li key={l.id}>
                  <button
                    className={`node ${done ? 'done' : ''} ${open_ ? '' : 'locked'} ${l === current ? 'current' : ''}`}
                    aria-current={l === current ? 'step' : undefined}
                    onClick={() => (open_ ? open(l) : setAsking(l))}
                    aria-label={open_ ? undefined : `${l.title} (locked)`}
                  >
                    <span className="node-num">
                      {ui + 1}.{li + 1}
                    </span>
                    <span className="node-glyph greek" lang="grc">
                      {l.items[0]?.show.split(' ')[0]}
                    </span>
                    <span className="node-text">
                      <strong>{l.title}</strong>
                      {saved ? (
                        <span className="small in-progress">In progress · {positionText(saved)}</span>
                      ) : (
                        <span className="small">{done ? `Best ${progress.lessonsDone[l.id]}%` : firstSentence(l.blurb)}</span>
                      )}
                    </span>
                    {!open_ && (
                      <span className="node-lock" title="Locked: tap to skip ahead">
                        <LockIcon size={15} />
                      </span>
                    )}
                    {done && (
                      <span className="node-mark" aria-label="done">
                        <CheckIcon size={15} />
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
          <span className="unit-num">Unit {ROMAN[UNITS.length]}</span>
          <span className="unit-title">Philosophical vocabulary</span>
        </h2>
        <p className="small">Continue in the <a href="#practice">Practice</a> tab: spaced review of {VOCAB.length} words, {PHRASES.length} quoted phrases and {NAMES.length} names, starting with Heidegger's core terms.</p>
      </section>
      {resumeAsk && (
        <Confirm
          title="Pick up where you left off?"
          confirm="Resume"
          cancel="Start over"
          onDismiss={() => setResumeAsk(null)}
          onCancel={() => {
            const { lesson } = resumeAsk
            setResumeAsk(null)
            clearSession(lessonKey(lesson.id))
            start(lesson, null)
          }}
          onConfirm={() => {
            const { lesson, saved } = resumeAsk
            setResumeAsk(null)
            start(lesson, saved)
          }}
        >
          <p>
            You stopped at step {positionText(resumeAsk.saved)} of <strong>{resumeAsk.lesson.title}</strong>.
          </p>
        </Confirm>
      )}
      {asking && (
        <Confirm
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
