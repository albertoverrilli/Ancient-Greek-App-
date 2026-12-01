import type { Step } from '../components/Session'
import { shuffle, withDistractors } from './random'
import type { Lesson } from '../data/lessons'
import { VOCAB, type Tag, type VocabEntry } from '../data/vocab'
import { pronounce } from './erasmian'
import { getProgress } from './progress'

/** Steps for an alphabet / word-piece lesson. */
export function lessonSteps(lesson: Lesson): Step[] {
  const intros: Step[] = lesson.items.map((item) => ({ kind: 'intro-item', item }))
  const shows = lesson.items.map((x) => x.show)
  const hints = lesson.items.map((x) => x.hint)
  const drills: Step[] = []
  for (const item of lesson.items) {
    if (lesson.items.length >= 2) {
      drills.push({ kind: 'listen-pick', audio: item.say, answer: item.show, options: withDistractors(item.show, shows) })
      drills.push({ kind: 'read-pick', prompt: item.show, answer: item.hint, options: withDistractors(item.hint, hints) })
    }
  }
  // listen to an example word and pick it among the lesson's examples
  const exampleWords = [...new Set(lesson.items.flatMap((x) => x.examples))]
  for (const w of shuffle(exampleWords).slice(0, 3)) {
    if (exampleWords.length >= 3) drills.push({ kind: 'listen-pick', audio: w, answer: w, options: withDistractors(w, exampleWords) })
  }
  const speak: Step[] = lesson.speak.map((text) => ({ kind: 'speak', text }))
  return [...intros, ...shuffle(drills), ...speak]
}

export type QuizMode = 'gloss' | 'heidegger' | 'definition'

/** The meaning shown for a word in a quiz. */
export function meaningOf(w: VocabEntry, mode: QuizMode): string {
  if (mode === 'heidegger') return w.h ?? w.en
  if (mode === 'definition') return w.def
  return w.en
}

export interface ReviewOptions {
  tags: Tag[] // empty = all
  maxTier: 1 | 2 | 3
  newPerSession: number
  mode: QuizMode
  speak: boolean
}

export function eligibleWords(o: Pick<ReviewOptions, 'tags' | 'maxTier'>): VocabEntry[] {
  return VOCAB.filter((w) => w.tier <= o.maxTier && (o.tags.length === 0 || w.tags.some((t) => o.tags.includes(t))))
}

/** Words due for review now, plus a few new ones. */
export function pickReviewWords(o: ReviewOptions, max = 10): { due: VocabEntry[]; fresh: VocabEntry[] } {
  const cards = getProgress().cards
  const pool = eligibleWords(o)
  const now = Date.now()
  const due = pool
    .filter((w) => cards[w.g] && cards[w.g].due <= now)
    .sort((a, b) => cards[a.g].due - cards[b.g].due)
    .slice(0, max)
  const fresh = pool
    .filter((w) => !cards[w.g])
    .sort((a, b) => a.tier - b.tier)
    .slice(0, Math.max(0, Math.min(o.newPerSession, max - due.length)))
  return { due, fresh }
}

export function reviewSteps(o: ReviewOptions, due: VocabEntry[], fresh: VocabEntry[]): Step[] {
  // wrong answers come from the chosen vocabulary, or from everything when that is too small to fill a question
  const chosen = eligibleWords(o)
  const pool = chosen.length >= 8 ? chosen : VOCAB
  const meanings = (mode: QuizMode) => pool.map((w) => meaningOf(w, mode))
  const words = [...fresh, ...due]
  const allGreek = pool.map((w) => w.g)
  const steps: Step[] = []
  for (const w of fresh) steps.push({ kind: 'intro-word', word: w })
  const drills: Step[] = []
  const speaking: Step[] = []
  for (const w of words) {
    const m = meaningOf(w, o.mode)
    drills.push({ kind: 'meaning', prompt: w.g, answer: m, options: withDistractors(m, meanings(o.mode)) })
    // reverse direction for words already seen at least once
    if (!fresh.includes(w)) drills.push({ kind: 'meaning-rev', prompt: w.en, answer: w.g, options: withDistractors(w.g, similarLooking(w.g, allGreek)) })
    drills.push({
      kind: 'read-pick',
      prompt: w.g,
      answer: pronounce(w.g).respell,
      options: withDistractors(pronounce(w.g).respell, similarLooking(w.g, allGreek).map((g) => pronounce(g).respell)),
    })
    if (o.speak) speaking.push({ kind: 'speak', text: w.g })
  }
  // speaking shows the word's meanings, so it comes after the meaning questions
  return [...steps, ...shuffle(drills), ...shuffle(speaking)]
}

/** Prefer distractors of similar length so the choice is about reading, not size. */
function similarLooking(word: string, pool: string[]): string[] {
  return [...pool].sort((a, b) => Math.abs(a.length - word.length) - Math.abs(b.length - word.length)).slice(0, 8)
}
