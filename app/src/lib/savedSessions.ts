/**
 * Sessions left part-way through (a lesson, or a practice review), saved after
 * every step so they can be picked up again, even after the app is closed.
 * Kept on this device only.
 */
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

const KEY = 'grc.sessions.v1'
const MAX_AGE = 30 * 864e5 // forget sessions untouched for a month

export const lessonKey = (lessonId: string) => `lesson:${lessonId}`
export const REVIEW_KEY = 'review'

function readAll(): Record<string, SavedSession> {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, SavedSession>
    const now = Date.now()
    for (const [k, s] of Object.entries(all)) {
      if (!s || !Array.isArray(s.queue) || now - s.savedAt > MAX_AGE || s.i >= s.queue.length) delete all[k]
    }
    return all
  } catch {
    return {}
  }
}

function writeAll(all: Record<string, SavedSession>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // storage full or unavailable: resuming is a convenience, so carry on without it
  }
}

export function loadSession(key: string): SavedSession | null {
  return readAll()[key] ?? null
}

export function saveSession(key: string, s: SavedSession) {
  const all = readAll()
  all[key] = s
  writeAll(all)
}

export function clearSession(key: string) {
  const all = readAll()
  if (key in all) {
    delete all[key]
    writeAll(all)
  }
}

/** "8 of 20": the step you are on, counting re-asked questions. */
export const positionText = (s: SavedSession) => `${s.i + 1} of ${s.queue.length}`
