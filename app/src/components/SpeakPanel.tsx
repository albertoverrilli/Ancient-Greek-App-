import { useEffect, useRef, useState } from 'react'
import { enableSpeech, scorePronunciation, shouldAutoLoad, speechCrashedLastTime, useAsrStatus } from '../lib/asr'
import { pronounce } from '../lib/erasmian'
import { Recorder, type Recording } from '../lib/recorder'
import type { WordScore } from '../lib/scoring'
import { MODEL } from '../lib/modelConfig'
import { playUrl } from '../lib/audio'
import { PlayButton, PronHint } from './common'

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
  const [showHint, setShowHint] = useState(true)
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
      <div className="speak-word greek">{text}</div>
      <div className="speak-tools">
        <PlayButton text={text} label="Hear it" />
        <PlayButton text={text} label="Slow" slow />
        <button className="link" onClick={() => setShowHint((s) => !s)}>
          {showHint ? 'Hide' : 'Show'} pronunciation
        </button>
      </div>
      <PronHint text={text} show={showHint} />

      {phase === 'recording' ? (
        <button className="mic recording" onClick={stop} aria-label="Stop recording">
          <span className="dot" /> Tap when done
        </button>
      ) : phase === 'scoring' ? (
        <div className="mic busy">{asr.state === 'loading' ? 'Loading speech model…' : 'Listening…'}</div>
      ) : (
        <button className="mic" onClick={start} aria-label="Record">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden>
            <path fill="currentColor" d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12h-2z" />
          </svg>
          {phase === 'idle' ? 'Tap and say it' : 'Try again'}
        </button>
      )}
      {err && <p className="error">{err}</p>}

      {score && phase === 'scored' && <ScoreView text={text} score={score} />}

      {rec && (phase === 'scored' || phase === 'selfcheck') && (
        <div className="compare">
          <button className="secondary" onClick={() => playUrl(rec.url)}>
            ▶ Your recording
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

const VERDICT_TEXT = { good: 'good', close: 'close', off: 'needs work' }

function ScoreView({ text, score }: { text: string; score: WordScore }) {
  const p = pronounce(text)
  // walk the units in order, grouping by word
  const offsets = p.words.map((w) => w.syllables.reduce((n, s) => n + s.units.length, 0))
  const words = p.words.map((w, wi) => {
    const start = offsets.slice(0, wi).reduce((a, b) => a + b, 0)
    return w.syllables.flatMap((s) => s.units).map((u, i) => ({ u, s: score.units[start + i] }))
  })
  const weak = score.units.filter((u) => u.verdict !== 'good')
  const pct = Math.round(score.score)
  return (
    <div className="score">
      <div className={`score-num ${pct >= 75 ? 'good' : pct >= 60 ? 'close' : 'off'}`}>{pct}</div>
      <div className="score-word greek">
        {words.map((w, wi) => (
          <span key={wi} className="sw">
            {w.map(({ u, s }, i) => (
              <span key={i} className={`su ${s?.verdict ?? ''}`} title={`/${u.ipa}/ ${s ? VERDICT_TEXT[s.verdict] : ''}`}>
                {u.greek || (u.ipa === 'h' ? '‘' : '')}
              </span>
            ))}
          </span>
        ))}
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
