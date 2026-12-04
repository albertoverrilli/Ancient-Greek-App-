/**
 * Optional account: username + password, so progress follows you between
 * devices. Progress still lives in localStorage first; when signed in, every
 * change is also saved to the server a moment later, and on start-up (or on
 * coming back to the app) the two copies are merged. Lessons and reviews left
 * part-way travel along with the progress.
 */
import { useSyncExternalStore } from 'react'
import { getProgress, mergeProgress, replaceProgress, resetProgress, subscribeProgress, type Progress } from './progress'
import { exportSessions, forgetAllSessions, importSessions, subscribeSessions, type SessionSet } from './savedSessions'

/** The website hosts the API; `npm run dev` uses the local stand-in (npm run account-server). */
export const ACCOUNT_API: string =
  import.meta.env.VITE_ACCOUNT_API ??
  (import.meta.env.DEV ? 'http://localhost:8787' : 'https://www.albertoverrilli.com/api/phone-greek')

const KEY = 'grc.account.v1'
const SAVE_DELAY = 1500

export interface AccountState {
  username: string | null
  token: string | null
  lastSync: number // epoch ms of the last successful save or load, 0 = never
  syncing: boolean
  error: string | null
}

let state: AccountState = { username: null, token: null, lastSync: 0, syncing: false, error: null, ...stored() }
const listeners = new Set<() => void>()

function stored(): Partial<AccountState> {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { username: s.username ?? null, token: s.token ?? null, lastSync: s.lastSync ?? 0 }
  } catch {
    return {}
  }
}

function set(patch: Partial<AccountState>) {
  state = { ...state, ...patch }
  const { username, token, lastSync } = state
  if (token) localStorage.setItem(KEY, JSON.stringify({ username, token, lastSync }))
  else localStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}

export const useAccount = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )

class HttpError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function call<T>(op: string, body: Record<string, unknown> = {}, keepalive = false): Promise<T> {
  let r: Response
  const json = JSON.stringify({ op, ...body })
  try {
    r = await fetch(ACCOUNT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}) },
      body: json,
      // keepalive lets a save finish as the page closes, but browsers cap it at 64 KB
      keepalive: keepalive && json.length < 60_000,
    })
  } catch {
    throw new HttpError(0, 'Could not reach the server. Check your connection.')
  }
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new HttpError(r.status, data.error ?? `The server answered ${r.status}.`)
  return data as T
}

/** A signed-in request failed because the session is gone: sign out locally, keep the progress. */
function handleFailure(e: unknown) {
  if (e instanceof HttpError && e.status === 401) set({ token: null, username: null, lastSync: 0, error: e.message })
  else set({ error: e instanceof Error ? e.message : String(e) })
}

let timer: ReturnType<typeof setTimeout> | undefined
let dirty = false

async function push(keepalive = false) {
  clearTimeout(timer)
  if (!state.token) return
  dirty = false
  try {
    set({ syncing: true })
    // saved places ride along inside the progress blob, so the server needs no change
    await call('save', { progress: { ...getProgress(), savedSessions: exportSessions() } }, keepalive)
    set({ syncing: false, error: null, lastSync: Date.now() })
  } catch (e) {
    dirty = true
    set({ syncing: false })
    handleFailure(e)
  }
}

/** Load the account's progress, merge it with this device's, and save the result back. */
export async function syncNow() {
  if (!state.token) return
  try {
    set({ syncing: true })
    const { progress } = await call<{ progress: (Progress & { savedSessions?: SessionSet }) | null }>('load')
    if (progress) {
      const { savedSessions, ...remote } = progress
      importSessions(savedSessions)
      replaceProgress(mergeProgress(getProgress(), remote))
    }
    await push()
  } catch (e) {
    set({ syncing: false })
    handleFailure(e)
  }
}

async function enter(op: 'signup' | 'login', username: string, password: string) {
  const r = await call<{ token: string; username: string }>(op, { username, password })
  set({ token: r.token, username: r.username, error: null, lastSync: 0 })
  await syncNow()
}

export const signUp = (username: string, password: string) => enter('signup', username, password)
export const signIn = (username: string, password: string) => enter('login', username, password)

/** Save anything pending, end the session, and clear this device's progress (it is kept in the account). */
export async function signOut() {
  if (dirty || timer) await push()
  await call('logout').catch(() => {})
  set({ token: null, username: null, lastSync: 0, error: null })
  resetProgress()
  forgetAllSessions()
}

/** Deletes the account and its saved progress. This device keeps its own copy. */
export async function deleteAccount(password: string) {
  await call('delete', { password })
  clearTimeout(timer)
  set({ token: null, username: null, lastSync: 0, error: null })
}

let started = false
/** Call once at start-up: merges with the account and saves future changes automatically. */
export function startAccountSync() {
  if (started) return
  started = true
  const schedule = () => {
    if (!state.token) return
    dirty = true
    clearTimeout(timer)
    timer = setTimeout(() => push(), SAVE_DELAY)
  }
  subscribeProgress(schedule)
  subscribeSessions(schedule)
  // flush before the tab is hidden or closed; on coming back, fetch what other
  // devices saved meanwhile (at most once a minute); retry after reconnecting
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && dirty) push(true)
    else if (document.visibilityState === 'visible' && state.token && !state.syncing && Date.now() - state.lastSync > 60_000) syncNow()
  })
  window.addEventListener('online', () => {
    if (dirty) push()
  })
  syncNow()
}
