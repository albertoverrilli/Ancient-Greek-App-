import { Capacitor } from '@capacitor/core'
import humanAudio from '../data/humanAudio.json'
import { enableSpeech, useAsrStatus } from '../lib/asr'
import { MODEL } from '../lib/modelConfig'
import { resetProgress, useProgress } from '../lib/progress'
import { useAccount } from '../lib/account'
import { setTheme, useTheme, type Scheme, type Style } from '../lib/theme'
import { ModelProgress } from '../components/SpeakPanel'
import { STYLE_LABEL, type HumanClip } from '../lib/audio'

export function About() {
  const asr = useAsrStatus()
  const p = useProgress()
  const acct = useAccount()
  const theme = useTheme()
  const clips = humanAudio as HumanClip[]
  return (
    <div className="about" data-title="Settings and about">
      <section>
        <h2>Your progress</h2>
        <p>
          {p.xp} XP · {p.streak}-day streak · {Object.keys(p.lessonsDone).length} lessons · {Object.keys(p.cards).length} words
          seen
        </p>
        <p>
          <a href="#account">{acct.username ? `Account: ${acct.username}` : 'Sign in or create an account'}</a> to keep your
          progress across devices.
        </p>
        <button
          className="link danger"
          onClick={() => {
            if (
              confirm(
                acct.username ? 'Erase all progress on this device and in your account?' : 'Erase all progress on this device?',
              )
            )
              resetProgress()
          }}
        >
          Reset progress
        </button>
      </section>

      {!Capacitor.isNativePlatform() && (
        <section>
          <h2>Android app</h2>
          <p>
            Φωνή is also an Android app: everything works offline, with all the audio built in. Open this page on your phone,
            download the app, then open the file to install it. Android will ask you to allow installs from your browser once.
          </p>
          <a className="secondary download" href={ANDROID_APK}>
            Download for Android <span className="small">(APK, 21 MB)</span>
          </a>
        </section>
      )}

      <section>
        <h2>Appearance</h2>
        <div className="setting">
          <span>Style</span>
          <div className="seg">
            {(
              [
                ['nmtui', 'Terminal'],
                ['classic', 'Classic'],
                ['mono', 'Black & white'],
              ] as [Style, string][]
            ).map(([v, label]) => (
              <button key={v} className={theme.style === v ? 'on' : ''} onClick={() => setTheme({ style: v })}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {theme.style !== 'nmtui' && (
          <div className="setting">
            <span>Light or dark</span>
            <div className="seg">
              {(
                [
                  ['auto', 'Auto'],
                  ['light', 'Light'],
                  ['dark', 'Dark'],
                ] as [Scheme, string][]
              ).map(([v, label]) => (
                <button key={v} className={theme.scheme === v ? 'on' : ''} onClick={() => setTheme({ scheme: v })}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section>
        <h2>Speech feedback</h2>
        <p>
          Pronunciation is checked by a multilingual phoneme recognizer (wav2vec2 XLSR-53, fine-tuned on espeak phonemes) that
          runs entirely on your device. Nothing you say is uploaded.
        </p>
        <p>
          Status: <strong>{asr.state === 'off' ? 'off' : asr.state}</strong>
        </p>
        {asr.state === 'off' && (
          <button className="secondary" onClick={enableSpeech}>
            Download speech model (~{MODEL.approxMB} MB)
          </button>
        )}
        <ModelProgress />
        <p className="small">
          How it works: the expected Erasmian sounds of the word are aligned to your recording, and for each sound the model is
          asked whether it prefers that sound over every alternative. That is more robust than transcribing what you said and
          comparing spellings. It is good at catching wrong consonants and vowel qualities, less reliable on vowel length, and
          does not judge pitch accent.
        </p>
      </section>

      <section>
        <h2>The pronunciation used</h2>
        <p>
          Erasmian, as commonly taught to English speakers: η = long open "ay", ω = "aw", υ = French "u", ου = "oo", θ = "th" in
          thin, φ = "f", χ = "kh" (Bach), ζ = "dz", rough breathing = "h", iota subscript silent, stress on the accented syllable.
          Erasmian varies by teacher, so common alternatives (e.g. ζ as "zd", χ as "k") are accepted when scoring.
        </p>
      </section>

      <section>
        <h2>Audio sources</h2>
        <p>
          Reference audio for every word is synthesized with <a href="https://github.com/espeak-ng/espeak-ng">eSpeak NG</a>'s
          Ancient Greek voice (GPL-3.0). Open-licensed recordings by real speakers are rare; where one exists it is offered as
          well, labelled with its pronunciation style.
        </p>
        <ul className="credits">
          {clips.map((c) => (
            <li key={c.file}>
              <span className="greek">{c.word}</span>: {c.speaker}, {STYLE_LABEL[c.style] ?? c.style},{' '}
              <a href={c.source} target="_blank" rel="noreferrer">
                {c.license}
              </a>{' '}
              (Wikimedia Commons{c.source.includes('LL-') ? ' / Lingua Libre' : ''})
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

/** Always points at the latest build (a redirect on the website). */
const ANDROID_APK = 'https://www.albertoverrilli.com/phoni.apk'
