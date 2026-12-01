/**
 * Learner progress in localStorage: finished lessons, XP, and a Leitner-box
 * spaced-repetition schedule per vocabulary word.
 */
import { useSyncExternalStore } from 'react'

export interface CardState {
  box: number // 0 = new, 1..6
  due: number // epoch ms
  seen: number
  lastSpeak?: number // last pronunciation score 0..100
}

export interface Progress {
  lessonsDone: Record<string, number> // lesson id -> best score %
  xp: number
  cards: Record<string, CardState> // keyed by Greek word
  streakDay: string
  streak: number
  skipped: string[] // lesson ids unlocked early by choice
}

const KEY = 'grc.progress.v1'
const empty: Progress = { lessonsDone: {}, xp: 0, cards: {}, streakDay: '', streak: 0, skipped: [] }

let state: Progress = load()
const listeners = new Set<() => void>()

function load(): Progress {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return { ...empty }
  }
}

function save(next: Progress) {
  state = next
  localStorage.setItem(KEY, JSON.stringify(next))
  listeners.forEach((l) => l())
}

export const useProgress = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )

export const getProgress = () => state

/** Called after every change, e.g. to sync to an account. */
export function subscribeProgress(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Replace everything, e.g. with progress loaded from an account. */
export function replaceProgress(p: Progress) {
  save({ ...empty, ...p })
}

/**
 * Combine two copies of progress (this device and the account) without losing
 * work from either: best score per lesson, the more-practised copy of each card,
 * the higher XP, and the more recent streak.
 */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const lessonsDone = { ...a.lessonsDone }
  for (const [id, pct] of Object.entries(b.lessonsDone ?? {})) lessonsDone[id] = Math.max(pct, lessonsDone[id] ?? 0)
  const cards = { ...a.cards }
  for (const [w, c] of Object.entries(b.cards ?? {})) {
    const mine = cards[w]
    if (!mine || c.seen > mine.seen || (c.seen === mine.seen && c.due > mine.due)) cards[w] = c
  }
  const sa = a.streakDay ?? ''
  const sb = b.streakDay ?? ''
  const streak =
    sa === sb ? { streakDay: sa, streak: Math.max(a.streak, b.streak) } : sa > sb ? { streakDay: sa, streak: a.streak } : { streakDay: sb, streak: b.streak }
  const skipped = [...new Set([...(a.skipped ?? []), ...(b.skipped ?? [])])]
  return { lessonsDone, cards, xp: Math.max(a.xp ?? 0, b.xp ?? 0), ...streak, skipped }
}

const today = () => new Date().toISOString().slice(0, 10)

function bumpStreak(p: Progress): Progress {
  const t = today()
  if (p.streakDay === t) return p
  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10)
  return { ...p, streakDay: t, streak: p.streakDay === yesterday ? p.streak + 1 : 1 }
}

export function finishLesson(id: string, pct: number, xp: number) {
  const p = bumpStreak(state)
  save({ ...p, xp: p.xp + xp, lessonsDone: { ...p.lessonsDone, [id]: Math.max(pct, p.lessonsDone[id] ?? 0) } })
}

/** Unlock a lesson without finishing the one before it. */
export function unlockLesson(id: string) {
  if (!state.skipped.includes(id)) save({ ...state, skipped: [...state.skipped, id] })
}

/** Days until next review for each Leitner box. */
const INTERVAL_DAYS = [0, 1, 2, 4, 8, 16, 32]

export function reviewCard(word: string, correct: boolean, speakScore?: number) {
  const c = state.cards[word] ?? { box: 0, due: 0, seen: 0 }
  const box = correct ? Math.min(c.box + 1, 6) : 1
  const due = Date.now() + INTERVAL_DAYS[box] * 864e5 - 3600e3 // an hour of slack
  const p = bumpStreak(state)
  save({
    ...p,
    xp: p.xp + (correct ? 2 : 0),
    cards: { ...p.cards, [word]: { box, due, seen: c.seen + 1, lastSpeak: speakScore ?? c.lastSpeak } },
  })
}

export function resetProgress() {
  save({ ...empty })
}
