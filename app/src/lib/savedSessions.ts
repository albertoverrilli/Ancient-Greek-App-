/**
 * Sessions left part-way through (a lesson, or a practice review), saved after
 * every step so they can be picked up again, even after the app is closed.
 * When signed in they travel with the account (see account.ts), so a lesson left
 * on the phone can be resumed on the laptop.
 */
import { useSyncExternalStore } from 'react'
import type { Step } from '../components/Session'

/** A step in the session's queue. A missed question is queued again under the same id. */
export interface QueuedStep {
  id: number
  step: Step
}

export interface SavedResult {
  id: number
  correct: boolean
  speakScore?: number
}

export interface SavedSession {
  queue: QueuedStep[]
  i: number // the step to show next
  results: SavedResult[]
  savedAt: number
}

/**
 * Everything that syncs: the open sessions, and when each finished or restarted
 * session was cleared, so another device's older copy does not bring it back.
 */
export interface SessionSet {
  sessions: Record<string, SavedSession>
  cleared: Record<string, number>
}

const KEY = 'grc.sessions.v1'
const CLEARED_KEY = 'grc.sessions.cleared.v1'
const MAX_AGE = 30 * 864e5 // forget sessions (and clear-markers) untouched for a month

export const lessonKey = (lessonId: string) => `lesson:${lessonId}`
export const REVIEW_KEY = 'review'

const listeners = new Set<() => void>()
let version = 0
const changed = () => {
  version++
  listeners.forEach((l) => l())
}

/** Keep only well-formed, recent sessions, and drop any cleared after they were saved. */
function tidy(set: SessionSet, now = Date.now()): SessionSet {
  const sessions: Record<string, SavedSession> = {}
  const cleared: Record<string, number> = {}
  for (const [k, t] of Object.entries(set.cleared ?? {})) if (typeof t === 'number' && now - t < MAX_AGE) cleared[k] = t
  for (const [k, s] of Object.entries(set.sessions ?? {})) {
    if (!s || !Array.isArray(s.queue) || typeof s.savedAt !== 'number' || s.i >= s.queue.length) continue
    if (now - s.savedAt > MAX_AGE || (cleared[k] ?? 0) >= s.savedAt) continue
    sessions[k] = s
  }
  return { sessions, cleared }
}

function readSet(): SessionSet {
  try {
    return tidy({ sessions: JSON.parse(localStorage.getItem(KEY) ?? '{}'), cleared: JSON.parse(localStorage.getItem(CLEARED_KEY) ?? '{}') })
  } catch {
    return { sessions: {}, cleared: {} }
  }
}

function writeSet(set: SessionSet) {
  try {
    localStorage.setItem(KEY, JSON.stringify(set.sessions))
    localStorage.setItem(CLEARED_KEY, JSON.stringify(set.cleared))
  } catch {
    // storage full or unavailable: resuming is a convenience, so carry on without it
  }
  changed()
}

export function loadSession(key: string): SavedSession | null {
  return readSet().sessions[key] ?? null
}

export function saveSession(key: string, s: SavedSession) {
  const set = readSet()
  set.sessions[key] = s
  delete set.cleared[key]
  writeSet(set)
}

export function clearSession(key: string) {
  const set = readSet()
  if (!(key in set.sessions)) return
  delete set.sessions[key]
  set.cleared[key] = Date.now()
  writeSet(set)
}

/** Drop every saved place on this device (on signing out: they stay in the account). */
export function forgetAllSessions() {
  writeSet({ sessions: {}, cleared: {} })
}

/** Everything to send to the account. */
export const exportSessions = (): SessionSet => readSet()

/**
 * Combine two sets: for each lesson the most recently saved place wins, unless
 * either side finished or restarted it more recently still.
 */
export function mergeSessionSets(a: SessionSet, b: SessionSet, now = Date.now()): SessionSet {
  const cleared = { ...a.cleared }
  for (const [k, t] of Object.entries(b.cleared ?? {})) cleared[k] = Math.max(t, cleared[k] ?? 0)
  const sessions = { ...a.sessions }
  for (const [k, s] of Object.entries(b.sessions ?? {})) if (!sessions[k] || s.savedAt > sessions[k].savedAt) sessions[k] = s
  return tidy({ sessions, cleared }, now)
}

/** Merge in what the account had. */
export function importSessions(remote: SessionSet | undefined) {
  if (!remote || typeof remote !== 'object') return
  const merged = mergeSessionSets(readSet(), remote)
  if (JSON.stringify(merged) !== JSON.stringify(readSet())) writeSet(merged)
}

/** Called after every change, e.g. to sync to the account. */
export function subscribeSessions(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Re-render when saved sessions change (including when they arrive from the account). */
export const useSessionsVersion = () => useSyncExternalStore(subscribeSessions, () => version)

/** "8 of 20": the step you are on, counting re-asked questions. */
export const positionText = (s: SavedSession) => `${s.i + 1} of ${s.queue.length}`
