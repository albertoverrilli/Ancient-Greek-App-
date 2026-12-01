import { useEffect, useRef, useState } from 'react'
import type { LessonItem } from '../data/lessons'
import type { VocabEntry } from '../data/vocab'
import { Choices, PlayButton, PronHint, ProgressBar } from './common'
import { SpeakPanel } from './SpeakPanel'
import { humanClips, playText, STYLE_LABEL } from '../lib/audio'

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

/** Runs a list of steps Duolingo-style: missed questions come back at the end. */
export function Session({ steps: initial, onExit, onFinish }: { steps: Step[]; onExit: () => void; onFinish: (results: StepOutcome[]) => void }) {
  const [queue, setQueue] = useState<Step[]>(initial)
  const [i, setI] = useState(0)
  const [answered, setAnswered] = useState<boolean | null>(null)
  const [results, setResults] = useState<StepOutcome[]>([])
  const resultsRef = useRef<StepOutcome[]>([])
  const [done, setDone] = useState(false)
  const step = queue[i]
  const total = queue.length

  const record = (correct: boolean, speakScore?: number) => {
    const firstTry = !resultsRef.current.some((r) => r.step === step)
    if (firstTry) {
      resultsRef.current = [...resultsRef.current, { step, correct, speakScore }]
      setResults(resultsRef.current)
    }
    // missed multiple-choice questions are asked again at the end
    if (!correct && step.kind !== 'speak' && firstTry) setQueue((q) => [...q, step])
  }

  const next = () => {
    setAnswered(null)
    if (i + 1 >= queue.length) {
      setDone(true)
      onFinish(resultsRef.current)
    } else setI(i + 1)
  }

  if (done) {
    const graded = results.filter((r) => isGraded(r.step))
    const right = graded.filter((r) => r.correct).length
    const speaks = results.filter((r) => r.speakScore !== undefined)
    return (
      <div className="session done">
        <h2>Session complete</h2>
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
    <div className="session">
      <div className="session-top">
        <button className="close" onClick={onExit} aria-label="Exit">
          ✕
        </button>
        <ProgressBar value={i / total} />
      </div>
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
      {(!isGraded(step) || answered !== null) && step.kind !== 'speak' && (
        <div className={`footer ${answered === null ? '' : answered ? 'ok' : 'bad'}`}>
          {answered === false && <FeedbackAnswer step={step} />}
          {answered === true && <span className="fb">Correct!</span>}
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
      Answer: <strong className={step.kind === 'meaning' ? '' : 'greek'}>{step.answer}</strong>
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
          </div>
        ))}
      </div>
    </div>
  )
}

export function IntroWord({ word }: { word: VocabEntry }) {
  const clips = humanClips(word.g)
  return (
    <div className="intro">
      <div className="intro-big greek">{word.g}</div>
      <PronHint text={word.g} gloss={false} />
      <div className="row center">
        <PlayButton text={word.g} big label="Listen" />
        <PlayButton text={word.g} slow label="Slow" />
      </div>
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
    </div>
  )
}
