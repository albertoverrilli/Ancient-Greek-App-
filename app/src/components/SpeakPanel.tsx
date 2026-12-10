import { useEffect, useRef, useState } from 'react'
import { enableSpeech, scorePronunciation, shouldAutoLoad, speechCrashedLastTime, useAsrStatus } from '../lib/asr'
import { Recorder, type Recording } from '../lib/recorder'
import type { WordScore } from '../lib/scoring'
import { MODEL } from '../lib/modelConfig'
import { playUrl } from '../lib/audio'
import { PlayButton, Schema, type Verdict } from './common'

type Phase = 'idle' | 'recording' | 'scoring' | 'scored' | 'selfcheck'

/**
 * Read a word aloud and get feedback. With the speech model loaded, each
 * sound is scored; without it, the learner records, compares with the
 * reference and grades themself.
 */
export function SpeakPanel(props: { text: string; onResult?: (passed: boolean, score?: number) => void }) {
  // remount for each new word so all recording state starts fresh
  return <SpeakPanelInner key={props.text} {...props} />
}

function SpeakPanelInner({ text, onResult }: { text: string; onResult?: (passed: boolean, score?: number) => void }) {
  const asr = useAsrStatus()
  const [phase, setPhase] = useState<Phase>('idle')
  const [rec, setRec] = useState<Recording | null>(null)
  const [score, setScore] = useState<WordScore | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const recorder = useRef(new Recorder())
  const reported = useRef(false)

  useEffect(() => {
    const r = recorder.current
    return () => r.cancel()
  }, [])
  useEffect(() => {
    // the Android app loads the model when it is first needed rather than at start-up
    if (shouldAutoLoad()) enableSpeech()
  }, [])

  const report = (passed: boolean, s?: number) => {
    if (reported.current) return
    reported.current = true
    onResult?.(passed, s)
  }

  const stop = async () => {
    try {
      const r = await recorder.current.stop()
      setRec(r)
      if (asr.state === 'ready' || asr.state === 'loading') {
        setPhase('scoring')
        const res = await scorePronunciation(r.samples.slice(), text)
        setScore(res)
        setPhase('scored')
      } else {
        setPhase('selfcheck')
      }
    } catch (e) {
      setErr(String((e as Error).message ?? e))
      setPhase('idle')
    }
  }

  const start = async () => {
    setErr(null)
    setScore(null)
    try {
      await recorder.current.start(5000, () => void stop())
      setPhase('recording')
    } catch {
      setErr('Microphone permission is needed to practise speaking.')
    }
  }

  const passed = score ? score.score >= 60 : false

  return (
    <div className="speak">
      <Schema
        text={text}
        pron={showHint || phase === 'scored'}
        verdicts={score && phase === 'scored' ? score.units.map((u) => u.verdict as Verdict) : undefined}
      />
      <div className="speak-tools">
        <PlayButton text={text} label="Hear it" />
        <PlayButton text={text} label="Slow" slow />
        {phase !== 'scored' && (
          <button className="reveal" onClick={() => setShowHint((s) => !s)}>
            {showHint ? 'Hide spelling & pronunciation' : 'Spelling & pronunciation'}
          </button>
        )}
      </div>

      {phase === 'recording' ? (
        <button className="mic recording" onClick={stop} aria-label="Stop recording">
          <span className="dot" /> Tap when done
        </button>
      ) : phase === 'scoring' ? (
        <div className="mic busy">{asr.state === 'loading' ? 'Loading speech model…' : 'Listening…'}</div>
      ) : (
        <button className="mic" onClick={start} aria-label="Record">
          <span className="dot" />
          {phase === 'idle' ? 'Tap and say it' : 'Try again'}
        </button>
      )}
      {err && <p className="error">{err}</p>}

      {score && phase === 'scored' && <ScoreView score={score} />}

      {rec && (phase === 'scored' || phase === 'selfcheck') && (
        <div className="compare">
          <button className="secondary" onClick={() => playUrl(rec.url)}>
            Your recording
          </button>
          <PlayButton text={text} label="Reference" />
        </div>
      )}

      {phase === 'scored' && onResult && (
        <button className={`primary ${passed ? '' : 'muted'}`} onClick={() => report(passed, score?.score)}>
          {passed ? 'Continue' : 'Move on'}
        </button>
      )}

      {phase === 'selfcheck' && onResult && (
        <div className="selfcheck">
          <p>Compare your recording with the reference. How did it go?</p>
          <div className="row">
            <button className="secondary" onClick={() => report(false)}>
              Not yet
            </button>
            <button className="primary" onClick={() => report(true)}>
              Sounded right
            </button>
          </div>
        </div>
      )}

      {asr.state === 'off' && (
        <div className="speech-offer">
          {speechCrashedLastTime ? (
            <p>
              <strong>The speech model did not finish loading last time.</strong> The app may have run short of memory. You can try
              again, or keep practising with the self-check below.
            </p>
          ) : (
            <p>
              <strong>Automatic feedback is off.</strong> Turn it on to have each sound checked. The speech model is a one-time
              download of about {MODEL.approxMB} MB and runs privately on this device.
            </p>
          )}
          <button className="secondary" onClick={enableSpeech}>
            {speechCrashedLastTime ? 'Try loading it again' : 'Turn on speech feedback'}
          </button>
        </div>
      )}
      {asr.state === 'loading' && phase !== 'scoring' && <ModelProgress />}
      {asr.state === 'error' && <p className="error">Speech model failed to load: {asr.message}</p>}
      {onResult && phase === 'idle' && (
        <button className="link skip" onClick={() => report(true)}>
          Can't speak now: skip
        </button>
      )}
    </div>
  )
}

export function ModelProgress() {
  const s = useAsrStatus()
  if (s.state !== 'loading') return null
  const pct = s.total ? Math.round((100 * s.loaded) / s.total) : 0
  return (
    <div className="model-progress">
      Downloading speech model… {s.total ? `${pct}% of ${Math.round(s.total / 1e6)} MB` : ''}
      <div className="bar">
        <div className="bar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function ScoreView({ score }: { score: WordScore }) {
  const weak = score.units.filter((u) => u.verdict !== 'good')
  const pct = Math.round(score.score)
  return (
    <div className="score">
      <div className="score-line">
        <span className={`score-num ${pct >= 75 ? 'good' : pct >= 60 ? 'close' : 'off'}`}>{pct}</span>
        <span className="score-legend">
          <span className="key good">good</span> <span className="key close">close</span> <span className="key off">needs work</span>
        </span>
      </div>
      {weak.length > 0 ? (
        <ul className="tips">
          {weak.slice(0, 3).map((u, i) => (
            <li key={i}>
              <span className="greek">{u.unit.greek || 'rough breathing'}</span> should sound like <code>/{u.unit.ipa}/</code>
              {u.heard ? (
                <>
                  ; it sounded more like <code>/{u.heard}/</code>
                </>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="tips">Every sound came through clearly.</p>
      )}
      <details className="heard">
        <summary>What the model heard</summary>
        <code>/{score.heard.join(' ')}/</code>
        <p className="small">
          Automatic scoring is a practice aid, not a teacher: it is reliable on consonants and vowel quality, weaker on vowel
          length, and it ignores pitch.
        </p>
      </details>
    </div>
  )
}
