import { useEffect, useState } from 'react'
import { Learn } from './screens/Learn'
import { Practice } from './screens/Practice'
import { Words } from './screens/Words'
import { About } from './screens/About'
import { Account } from './screens/Account'
import { startAccountSync, useAccount } from './lib/account'
import { enableSpeech, speechWanted } from './lib/asr'
import { useProgress } from './lib/progress'

type Tab = 'learn' | 'practice' | 'words' | 'about' | 'account'
const ALL_TABS: Tab[] = ['learn', 'practice', 'words', 'about', 'account']
const tabFromHash = (): Tab => {
  const h = location.hash.slice(1) as Tab
  return ALL_TABS.includes(h) ? h : 'learn'
}

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'learn', label: 'Learn', icon: 'α' },
  { id: 'practice', label: 'Practice', icon: 'λ' },
  { id: 'words', label: 'Words', icon: 'Ω' },
  { id: 'about', label: 'More', icon: '⋯' },
]

export default function App() {
  const [tab, setTab] = useState<Tab>(tabFromHash)
  const [immersive, setImmersive] = useState(false)
  const progress = useProgress()
  const account = useAccount()

  useEffect(() => {
    // re-load the speech model in the background if the learner turned it on before
    if (speechWanted()) enableSpeech()
    startAccountSync()
    // links such as <a href="#account"> switch tabs
    const onHash = () => setTab(tabFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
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
          <div className="top-right">
            <div className="streak" title="Daily streak · XP">
              🔥 {progress.streak} · {progress.xp} XP
            </div>
            <button
              className={`account-chip ${tab === 'account' ? 'on' : ''}`}
              onClick={() => setTab('account')}
              title={account.username ? `Signed in as ${account.username}` : 'Sign in to save your progress'}
            >
              <span aria-hidden="true">{account.username ? '●' : '○'}</span> {account.username ?? 'Sign in'}
            </button>
          </div>
        </header>
      )}
      <main>
        {tab === 'learn' && <Learn onImmersive={setImmersive} />}
        {tab === 'practice' && <Practice onImmersive={setImmersive} />}
        {tab === 'words' && <Words />}
        {tab === 'about' && <About />}
        {tab === 'account' && <Account />}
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
