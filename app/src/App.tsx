import { useEffect, useState } from 'react'
import { Learn } from './screens/Learn'
import { Practice } from './screens/Practice'
import { Words } from './screens/Words'
import { About } from './screens/About'
import { enableSpeech, speechWanted } from './lib/asr'
import { useProgress } from './lib/progress'

type Tab = 'learn' | 'practice' | 'words' | 'about'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'learn', label: 'Learn', icon: 'α' },
  { id: 'practice', label: 'Practice', icon: 'λ' },
  { id: 'words', label: 'Words', icon: 'Ω' },
  { id: 'about', label: 'More', icon: '⋯' },
]

export default function App() {
  const [tab, setTab] = useState<Tab>(() => (location.hash.slice(1) as Tab) || 'learn')
  const [immersive, setImmersive] = useState(false)
  const progress = useProgress()

  useEffect(() => {
    // re-load the speech model in the background if the learner turned it on before
    if (speechWanted()) enableSpeech()
  }, [])
  useEffect(() => {
    history.replaceState(null, '', '#' + tab)
  }, [tab])

  return (
    <div className={`app ${immersive ? 'immersive' : ''}`}>
      {!immersive && (
        <header className="top">
          <h1>
            <span className="greek">Φωνή</span> <span className="sub">Greek for readers of philosophy</span>
          </h1>
          <div className="streak" title="Daily streak · XP">
            🔥 {progress.streak} · {progress.xp} XP
          </div>
        </header>
      )}
      <main>
        {tab === 'learn' && <Learn onImmersive={setImmersive} />}
        {tab === 'practice' && <Practice onImmersive={setImmersive} />}
        {tab === 'words' && <Words />}
        {tab === 'about' && <About />}
      </main>
      {!immersive && (
        <nav className="tabs">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              <span className="tab-icon greek">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
