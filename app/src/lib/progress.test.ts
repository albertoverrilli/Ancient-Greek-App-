import { describe, expect, it } from 'vitest'
import { mergeProgress, type Progress } from './progress'

const base: Progress = { lessonsDone: {}, xp: 0, cards: {}, streakDay: '', streak: 0, skipped: [] }

describe('mergeProgress', () => {
  it('keeps the best of both copies', () => {
    const phone: Progress = {
      lessonsDone: { vowels: 80, breathings: 100 },
      xp: 120,
      cards: { λόγος: { box: 3, due: 10, seen: 5 }, ψυχή: { box: 1, due: 5, seen: 1 } },
      streakDay: '2026-12-01',
      streak: 4,
      skipped: ['accents'],
    }
    const laptop: Progress = {
      lessonsDone: { vowels: 95, diphthongs: 70 },
      xp: 90,
      cards: { λόγος: { box: 2, due: 20, seen: 3 }, φύσις: { box: 1, due: 7, seen: 1 } },
      streakDay: '2026-11-29',
      streak: 9,
      skipped: ['accents', 'endings'],
    }
    const m = mergeProgress(phone, laptop)
    expect(m.lessonsDone).toEqual({ vowels: 95, breathings: 100, diphthongs: 70 })
    expect(m.xp).toBe(120)
    expect(m.cards.λόγος.seen).toBe(5) // the more-practised copy wins
    expect(Object.keys(m.cards).sort()).toEqual(['λόγος', 'φύσις', 'ψυχή'].sort())
    expect([m.streakDay, m.streak]).toEqual(['2026-12-01', 4]) // the more recent streak
    expect(m.skipped.sort()).toEqual(['accents', 'endings'])
    const back = mergeProgress(laptop, phone)
    expect({ ...back, skipped: back.skipped.sort() }).toEqual(m)
  })

  it('treats an empty copy as nothing to add', () => {
    const p: Progress = { ...base, xp: 7, lessonsDone: { vowels: 50 } }
    expect(mergeProgress(p, base)).toEqual(p)
    expect(mergeProgress(base, p)).toEqual(p)
  })
})
