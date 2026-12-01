import { useState } from 'react'
import { UNITS, type Lesson } from '../data/lessons'
import { Session } from '../components/Session'
import { NAMES, PHRASES, VOCAB } from '../data/vocab'
import { lessonSteps } from '../lib/steps'
import { finishLesson, useProgress } from '../lib/progress'

export function Learn({ onImmersive }: { onImmersive: (on: boolean) => void }) {
  const progress = useProgress()
  const [active, setActive] = useState<Lesson | null>(null)
  const [steps, setSteps] = useState<ReturnType<typeof lessonSteps>>([])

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

  // a lesson is unlocked when the previous one is done (first lesson always open)
  const flat = UNITS.flatMap((u) => u.lessons)
  const unlocked = (l: Lesson) => {
    const i = flat.indexOf(l)
    return i === 0 || flat[i - 1].id in progress.lessonsDone || l.id in progress.lessonsDone
  }

  return (
    <div className="learn">
      {UNITS.map((u, ui) => (
        <section key={u.id} className="unit">
          <h2>
            <span className="unit-num">Unit {ui + 1}</span> {u.title}
          </h2>
          <ol className="path">
            {u.lessons.map((l) => {
              const done = l.id in progress.lessonsDone
              const open_ = unlocked(l)
              return (
                <li key={l.id}>
                  <button className={`node ${done ? 'done' : ''} ${open_ ? '' : 'locked'}`} disabled={!open_} onClick={() => open(l)}>
                    <span className="node-badge greek">{done ? '✓' : l.items[0]?.show.split(' ')[0]}</span>
                    <span className="node-text">
                      <strong>{l.title}</strong>
                      <span className="small">{done ? `Best ${progress.lessonsDone[l.id]}%` : firstSentence(l.blurb)}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      <section className="unit">
        <h2>
          <span className="unit-num">Unit {UNITS.length + 1}</span> Philosophical vocabulary
        </h2>
        <p className="small">Continue in the Practice tab: spaced review of {VOCAB.length} words, {PHRASES.length} quoted phrases and {NAMES.length} names, starting with Heidegger's core terms.</p>
      </section>
    </div>
  )
}

const firstSentence = (s: string) => {
  const f = s.split('. ')[0]
  return /[.!?)]$/.test(f) ? f : f + '.'
}
