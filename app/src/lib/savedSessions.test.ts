import { describe, expect, it } from 'vitest'
import { mergeSessionSets, type SavedSession, type SessionSet } from './savedSessions'

const NOW = Date.UTC(2026, 11, 3)
const at = (minutesAgo: number) => NOW - minutesAgo * 60_000
const session = (i: number, savedAt: number): SavedSession => ({
  queue: Array.from({ length: 10 }, (_, id) => ({ id, step: { kind: 'speak', text: `w${id}` } })),
  i,
  results: [],
  savedAt,
})
const set = (sessions: SessionSet['sessions'] = {}, cleared: SessionSet['cleared'] = {}): SessionSet => ({ sessions, cleared })

describe('mergeSessionSets', () => {
  it('keeps the most recently saved place for each lesson', () => {
    const phone = set({ 'lesson:vowels': session(7, at(5)), review: session(2, at(60)) })
    const laptop = set({ 'lesson:vowels': session(3, at(30)), 'lesson:accents': session(4, at(10)) })
    const m = mergeSessionSets(phone, laptop, NOW)
    expect(m.sessions['lesson:vowels'].i).toBe(7)
    expect(Object.keys(m.sessions).sort()).toEqual(['lesson:accents', 'lesson:vowels', 'review'])
    expect(mergeSessionSets(laptop, phone, NOW)).toEqual(m)
  })

  it('does not bring back a lesson finished on another device', () => {
    const laptop = set({ 'lesson:vowels': session(3, at(30)) })
    const phone = set({}, { 'lesson:vowels': at(5) }) // finished on the phone afterwards
    const m = mergeSessionSets(laptop, phone, NOW)
    expect(m.sessions).toEqual({})
    expect(m.cleared['lesson:vowels']).toBe(at(5))
  })

  it('keeps a lesson restarted after it was finished elsewhere', () => {
    const phone = set({}, { 'lesson:vowels': at(30) })
    const laptop = set({ 'lesson:vowels': session(2, at(5)) })
    expect(mergeSessionSets(phone, laptop, NOW).sessions['lesson:vowels'].i).toBe(2)
  })

  it('drops month-old places and malformed entries', () => {
    const old = set({ 'lesson:vowels': session(3, at(31 * 24 * 60)), bad: { queue: 'x' } as unknown as SavedSession }, { 'lesson:x': at(40 * 24 * 60) })
    const m = mergeSessionSets(old, set(), NOW)
    expect(m).toEqual(set())
  })

  it('treats a missing set from an older app version as empty', () => {
    const phone = set({ review: session(1, at(1)) })
    expect(mergeSessionSets(phone, {} as SessionSet, NOW).sessions.review.i).toBe(1)
  })
})
