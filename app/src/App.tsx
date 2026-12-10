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

// the tab bar reads like a table of contents: I Learn · II Practice · III Words · IV More
const TABS: { id: Tab; label: string; num: string }[] = [
  { id: 'learn', label: 'Learn', num: 'I' },
  { id: 'practice', label: 'Practice', num: 'II' },
  { id: 'words', label: 'Words', num: 'III' },
  { id: 'about', label: 'More', num: 'IV' },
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
    // F1-F4 switch tabs (a keyboard shortcut kept from the terminal style)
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
            <span className="brand greek" lang="grc">Φωνή</span>
            <span className="sub">Greek for readers of philosophy</span>
          </h1>
          <div className="top-right">
            {progress.streak > 0 && (
              <span className="streak" title={`${progress.streak}-day streak · ${progress.xp} XP`}>
                Day {progress.streak}
              </span>
            )}
            <button
              className={`account-chip ${tab === 'account' ? 'on' : ''}`}
              onClick={() => setTab('account')}
              title={account.username ? `Signed in as ${account.username}` : 'Sign in to save your progress'}
            >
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
        <nav className="tabs" aria-label="Sections">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
              <span className="tab-num">{t.num}</span>
              <span className="tab-label">{t.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
