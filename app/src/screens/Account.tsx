import { useState, type FormEvent } from 'react'
import { deleteAccount, signIn, signOut, signUp, syncNow, useAccount } from '../lib/account'
import { useProgress } from '../lib/progress'

type Mode = 'signin' | 'signup'

function ago(t: number) {
  if (!t) return 'not yet'
  const s = Math.round((Date.now() - t) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.round(s / 60)} min ago`
  return new Date(t).toLocaleString()
}

export function Account() {
  const acct = useAccount()
  const p = useProgress()
  return (
    <div className="account" data-title="Account">
      {acct.token ? <SignedIn /> : <SignInForm />}
      <section>
        <h2>Progress on this device</h2>
        <p>
          {p.xp} XP · {p.streak}-day streak · {Object.keys(p.lessonsDone).length} lessons · {Object.keys(p.cards).length} words
          seen
        </p>
        {acct.token && <p className="small">Synced {ago(acct.lastSync)}.</p>}
      </section>
    </div>
  )
}

function SignInForm() {
  const acct = useAccount()
  const [mode, setMode] = useState<Mode>('signin')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (mode === 'signup' && password !== confirm) return setError('The two passwords do not match.')
    setBusy(true)
    setError(null)
    try {
      await (mode === 'signup' ? signUp : signIn)(username, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setBusy(false)
    }
  }

  return (
    <section>
      <h2>{mode === 'signin' ? 'Sign in' : 'Create an account'}</h2>
      <p className="small">
        Keep your progress in an account so it follows you to other devices. Everything works without one, too.
      </p>
      <div className="seg">
        {(['signin', 'signup'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            className={mode === m ? 'on' : ''}
            onClick={() => {
              setMode(m)
              setError(null)
            }}
          >
            {m === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        ))}
      </div>
      <form className="account-form" onSubmit={submit}>
        <label>
          Username
          <input
            className="search"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
        </label>
        <label>
          Password
          <input
            className="search"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            required
          />
        </label>
        {mode === 'signup' && (
          <label>
            Password again
            <input
              className="search"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />
          </label>
        )}
        {(error ?? acct.error) && <p className="error">{error ?? acct.error}</p>}
        <button className="primary big" disabled={busy}>
          {busy ? 'One moment…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>
      </form>
      {mode === 'signup' ? (
        <p className="small">
          Usernames are 3–24 letters, digits, dots, dashes or underscores; passwords need at least 6 characters. There is no
          email, so a forgotten password cannot be reset: keep it in your password manager. What you have done on this device so
          far is saved into the new account.
        </p>
      ) : (
        <p className="small">Signing in merges this device's progress with your account's, keeping the best of both.</p>
      )}
    </section>
  )
}

function SignedIn() {
  const acct = useAccount()
  const [deleting, setDeleting] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function remove(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      await deleteAccount(password)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  return (
    <>
      <section>
        <h2>
          Signed in as <span className="account-name">{acct.username}</span>
        </h2>
        <p>Your progress is saved to your account automatically.</p>
        {acct.error && <p className="error">{acct.error}</p>}
        <div className="row account-actions">
          <button className="secondary" onClick={syncNow} disabled={acct.syncing}>
            {acct.syncing ? 'Syncing…' : 'Sync now'}
          </button>
          <button className="secondary" onClick={signOut}>
            Sign out
          </button>
        </div>
        <p className="small">Signing out removes the progress from this device; it stays in your account.</p>
      </section>
      <section>
        {deleting ? (
          <form className="account-form" onSubmit={remove}>
            <p>Delete the account and the progress saved in it? This cannot be undone. This device keeps its own copy.</p>
            <label>
              Password
              <input
                className="search"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
            {error && <p className="error">{error}</p>}
            <div className="row account-actions">
              <button className="primary danger">Delete account</button>
              <button type="button" className="secondary" onClick={() => setDeleting(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button className="link danger" onClick={() => setDeleting(true)}>
            Delete account…
          </button>
        )}
      </section>
    </>
  )
}
