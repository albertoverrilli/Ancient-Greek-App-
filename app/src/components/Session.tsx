import { useEffect, useRef, useState } from 'react'
import type { LessonItem } from '../data/lessons'
import type { VocabEntry } from '../data/vocab'
import { Choices, PlayButton, PronHint, ProgressBar, Schema, Sources } from './common'
import { SpeakPanel } from './SpeakPanel'
import { humanClips, playText, STYLE_LABEL } from '../lib/audio'
import { clearSession, saveSession, type QueuedStep, type SavedResult, type SavedSession } from '../lib/savedSessions'

export type Step =
  | { kind: 'intro-item'; item: LessonItem }
  | { kind: 'intro-word'; word: VocabEntry }
  | { kind: 'listen-pick'; audio: string; answer: string; options: string[] }
  | { kind: 'read-pick'; prompt: string; answer: string; options: string[] }
  | { kind: 'meaning'; prompt: string; answer: string; options: string[] }
  | { kind: 'meaning-rev'; prompt: string; answer: string; options: string[] }
  | { kind: 'speak'; text: string }

export interface StepOutcome {
  step: Step
  correct: boolean
  speakScore?: number
}

const isGraded = (s: Step) => s.kind !== 'intro-item' && s.kind !== 'intro-word'

/**
 * Runs a list of steps Duolingo-style: missed questions come back at the end.
 * With a saveKey, the place is saved after every step so it can be resumed later.
 */
export function Session({
  steps: initial,
  title = 'Lesson',
  saveKey,
  resume,
  onExit,
  onFinish,
}: {
  steps: Step[]
  /** shown in the window's top border in the terminal look */
  title?: string
  saveKey?: string
  resume?: SavedSession | null
  onExit: () => void
  onFinish: (results: StepOutcome[]) => void
}) {
  const [queue, setQueue] = useState<QueuedStep[]>(() => resume?.queue ?? initial.map((step, id) => ({ id, step })))
  const [i, setI] = useState(resume?.i ?? 0)
  const [answered, setAnswered] = useState<boolean | null>(null)
  const [results, setResults] = useState<SavedResult[]>(resume?.results ?? [])
  const resultsRef = useRef<SavedResult[]>(results)
  const [done, setDone] = useState(false)
  const current = queue[i]
  const step = current.step
  const total = queue.length

  // remember the place after every change, so closing the app loses nothing
  // (a session closed before getting past its first step is not worth resuming)
  useEffect(() => {
    if (!saveKey || done) return
    if (i > 0 || results.length > 0) saveSession(saveKey, { queue, i, results, savedAt: Date.now() })
    else clearSession(saveKey)
  }, [saveKey, queue, i, results, done])

  const record = (correct: boolean, speakScore?: number) => {
    const firstTry = !resultsRef.current.some((r) => r.id === current.id)
    if (firstTry) {
      resultsRef.current = [...resultsRef.current, { id: current.id, correct, speakScore }]
      setResults(resultsRef.current)
    }
    // missed multiple-choice questions are asked again at the end
    if (!correct && step.kind !== 'speak' && firstTry) setQueue((q) => [...q, current])
  }

  const next = () => {
    setAnswered(null)
    if (i + 1 >= queue.length) {
      setDone(true)
      if (saveKey) clearSession(saveKey)
      const byId = new Map(queue.map((q) => [q.id, q.step]))
      onFinish(resultsRef.current.map((r) => ({ step: byId.get(r.id)!, correct: r.correct, speakScore: r.speakScore })))
    } else setI(i + 1)
  }

  // Enter continues, as on a text-mode dialog's default button
  const canContinue = !done && (!isGraded(step) || answered !== null) && step.kind !== 'speak'
  useEffect(() => {
    if (!canContinue) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || (e.target as HTMLElement)?.closest?.('button, input, textarea, select, dialog')) return
      e.preventDefault()
      next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (done) {
    const stepOf = new Map(queue.map((q) => [q.id, q.step]))
    const graded = results.filter((r) => isGraded(stepOf.get(r.id)!))
    const right = graded.filter((r) => r.correct).length
    const speaks = results.filter((r) => r.speakScore !== undefined)
    return (
      <div className="session done" data-title="Session complete">
        <p className="label">Session complete</p>
        <h2>{title}</h2>
        <p className="big-stat">
          {right}/{graded.length} right on the first try
        </p>
        {speaks.length > 0 && (
          <p>Average pronunciation score: {Math.round(speaks.reduce((a, r) => a + (r.speakScore ?? 0), 0) / speaks.length)}</p>
        )}
        <button className="primary" onClick={onExit}>
          Done
        </button>
      </div>
    )
  }

  return (
    <div className="session" data-title={title}>
      <div className="session-top">
        <button className="close" onClick={onExit} aria-label="Exit">
          ✕
        </button>
        <span className="running">{title}</span>
        <span className="count">
          {Math.min(i + 1, total)} / {total}
        </span>
      </div>
      <ProgressBar value={i / total} />
      <div className="step" key={i}>
        <StepView
          step={step}
          onAnswer={(c) => {
            setAnswered(c)
            record(c)
          }}
          onSpeak={(c, s) => {
            record(c, s)
            next()
          }}
        />
      </div>
      {canContinue && (
        <div className={`footer ${answered === null ? '' : answered ? 'ok' : 'bad'}`}>
          {answered === false && <FeedbackAnswer step={step} />}
          {answered === true && <span className="fb">Correct.</span>}
          <button className="primary" onClick={next}>
            Continue
          </button>
        </div>
      )}
    </div>
  )
}

function FeedbackAnswer({ step }: { step: Step }) {
  if (!('answer' in step)) return null
  return (
    <span className="fb">
      Answer: <strong className={step.kind === 'listen-pick' || step.kind === 'meaning-rev' ? 'greek' : ''}>{step.answer}</strong>
    </span>
  )
}

function StepView({ step, onAnswer, onSpeak }: { step: Step; onAnswer: (c: boolean) => void; onSpeak: (c: boolean, s?: number) => void }) {
  switch (step.kind) {
    case 'intro-item':
      return <IntroItem item={step.item} />
    case 'intro-word':
      return <IntroWord word={step.word} />
    case 'listen-pick':
      return <ListenPick step={step} onAnswer={onAnswer} />
    case 'read-pick':
      return (
        <>
          <h3>How is this pronounced?</h3>
          <div className="prompt greek">{step.prompt}</div>
          <Choices options={step.options} answer={step.answer} onAnswer={onAnswer} />
        </>
      )
    case 'meaning':
      return (
        <>
          <h3>What does this mean?</h3>
          <div className="prompt greek word-row">
            <span>{step.prompt}</span>
            <PlayButton text={step.prompt} />
          </div>
          <Choices options={step.options} answer={step.answer} onAnswer={onAnswer} />
        </>
      )
    case 'meaning-rev':
      return (
        <>
          <h3>Which word means…</h3>
          <div className="prompt">{step.prompt}</div>
          <Choices options={step.options} answer={step.answer} onAnswer={onAnswer} greek />
        </>
      )
    case 'speak':
      return (
        <>
          <h3>Say it aloud</h3>
          <SpeakPanel text={step.text} onResult={onSpeak} />
        </>
      )
  }
}

function ListenPick({ step, onAnswer }: { step: Extract<Step, { kind: 'listen-pick' }>; onAnswer: (c: boolean) => void }) {
  // autoplay once when the question appears
  useEffect(() => {
    const t = setTimeout(() => void playText(step.audio), 250)
    return () => clearTimeout(t)
  }, [step])
  return (
    <>
      <h3>What do you hear?</h3>
      <div className="prompt">
        <PlayButton text={step.audio} big label="Play" />
        <PlayButton text={step.audio} slow label="Slow" />
      </div>
      <Choices options={step.options} answer={step.answer} onAnswer={onAnswer} greek />
    </>
  )
}

function IntroItem({ item }: { item: LessonItem }) {
  return (
    <div className="intro">
      <div className="intro-symbol">
        <div className="intro-big greek">{item.show}</div>
        {item.name && <div className="intro-name">{item.name}</div>}
        {item.greekName && <div className="intro-greekname greek">{item.greekName}</div>}
        {item.meaning && <div className="intro-meaning">means “{item.meaning}”</div>}
      </div>
      <PlayButton text={item.say} big label="Listen" />
      <p className="hint">{item.hint}</p>
      <div className="examples">
        {item.examples.map((w) => (
          <div key={w} className="example">
            <div className="word-row">
              <span className="greek">{w}</span>
              <PlayButton text={w} />
            </div>
            <PronHint text={w} />
            <Sources text={w} />
          </div>
        ))}
      </div>
    </div>
  )
}

/** A word's figure, audio and meaning. `bare` leaves out the figure and play keys (shown by a speaking panel instead). */
export function IntroWord({ word, bare = false }: { word: VocabEntry; bare?: boolean }) {
  const clips = humanClips(word.g)
  const [pron, setPron] = useState(false)
  return (
    <div className="intro">
      {!bare && (
        <>
          <Schema text={word.g} pron={pron} />
          <div className="row">
            <PlayButton text={word.g} big label="Listen" />
            <PlayButton text={word.g} slow label="Slow" />
            {!pron && (
              <button className="reveal" onClick={() => setPron(true)}>
                Spelling &amp; pronunciation
              </button>
            )}
          </div>
        </>
      )}
      {clips.map((c) => (
        <div key={c.file} className="human-clip">
          <PlayButton url={c.file} label="Human speaker" /> <span className="small">{STYLE_LABEL[c.style] ?? c.style}</span>
        </div>
      ))}
      <dl className="meaning">
        <dt>Meaning</dt>
        <dd>{word.en}</dd>
        {word.h && (
          <>
            <dt>Heidegger</dt>
            <dd>{word.h}</dd>
          </>
        )}
        <dt>Note</dt>
        <dd>{word.def}</dd>
      </dl>
      <Sources text={word.g} />
    </div>
  )
}
