import { useEffect, useState } from 'react'
import { Learn } from './screens/Learn'
import { Practice } from './screens/Practice'
import { Words } from './screens/Words'
import { About } from './screens/About'
import { Account } from './screens/Account'
import { startAccountSync, useAccount } from './lib/account'
import { enableSpeech, isNativeApp, shouldAutoLoad } from './lib/asr'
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
    // (in the Android app it loads when first needed, so start-up stays light)
    if (!isNativeApp && shouldAutoLoad()) enableSpeech()
    startAccountSync()
    // links such as <a href="#account"> switch tabs
    const onHash = () => setTab(tabFromHash())
    window.addEventListener('hashchange', onHash)
    // F1-F4 switch tabs, like the function-key bar of a text-mode program
    const onKey = (e: KeyboardEvent) => {
      const n = /^F([1-4])$/.exec(e.key)
      if (!n || document.querySelector('.app.immersive')) return
      e.preventDefault()
      setTab(TABS[Number(n[1]) - 1].id)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('keydown', onKey)
    }
  }, [])
  useEffect(() => {
    history.replaceState(null, '', '#' + tab)
  }, [tab])

  return (
    <div className={`app ${immersive ? 'immersive' : ''}`}>
      {!immersive && (
        <header className="top">
          <h1>
            <span className="brand greek">Φωνή</span> <span className="sub">Greek for readers of philosophy</span>
          </h1>
          <div className="top-right">
            <div className="streak" title={`${progress.streak}-day streak · ${progress.xp} experience points`}>
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" className="flame">
                <path
                  fill="currentColor"
                  d="M12.4 2.6c.5 3-1.6 4.6-3 6.4-1.3 1.6-2.4 3.2-2.4 5.4A5 5 0 0 0 12 19.5a5 5 0 0 0 5-5.1c0-1.8-.8-3.3-1.7-4.4.1 1.4-.4 2.6-1.4 3.1.3-2.6-.3-6.9-1.5-10.5z"
                />
              </svg>
              <span className="tui-only">streak </span>
              <b>{progress.streak}</b>
              <span className="sep" />
              <b>{progress.xp}</b> XP
            </div>
            <button
              className={`account-chip ${tab === 'account' ? 'on' : ''}`}
              onClick={() => setTab('account')}
              title={account.username ? `Signed in as ${account.username}` : 'Sign in to save your progress'}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7">
                <circle cx="12" cy="8.5" r="3.6" />
                <path d="M4.8 19.6a7.4 7.4 0 0 1 14.4 0" strokeLinecap="round" />
              </svg>
              <span className="account-label">{account.username ?? 'Sign in'}</span>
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
              <span className="fkey tui-only">F{TABS.indexOf(t) + 1}</span>
              {t.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
