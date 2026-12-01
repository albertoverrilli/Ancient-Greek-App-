/**
 * Pronunciation scoring with a CTC phoneme recognizer (wav2vec2 espeak-cv-ft).
 *
 * Free-form phoneme recognition on non-native Ancient Greek is noisy, so we
 * do NOT simply transcribe and diff. Instead we use Goodness of Pronunciation
 * (GOP) with forced alignment:
 *
 *   1. Expand the expected word (from the Erasmian converter) into "slots",
 *      each slot being the set of model phoneme tokens we accept there.
 *   2. Viterbi-align those slots to the audio under the CTC topology.
 *   3. For each slot, compare the model's log-probability of the accepted
 *      tokens with its best competing token at the aligned frames.
 *      Positive = the model prefers what we expected; negative = it heard
 *      something else (which we report).
 *
 * Everything here is pure math on a logits matrix, so it runs in a worker,
 * in Node for calibration, and in tests.
 */
import type { Unit } from './erasmian'

export type Vocab = Record<string, number>

/** Tokens the model treats as near-identical for our purposes (leniency). */
const NEAR: Record<string, string[]> = {
  a: ['ɑ', 'ä', 'a.', 'aː', 'ɐ', 'ʌ', 'æ'],
  aː: ['a', 'ɑː', 'ɑ', 'a.ː', 'ä'],
  e: ['e̞', 'eː', 'ɛ', 'e:', 'ee'],
  eː: ['e', 'e:', 'ɛː', 'eɪ'],
  ɛ: ['e', 'ɛː', 'e̞'],
  ɛː: ['ɛ', 'eː', 'e', 'eɪ', 'ɛɪ'],
  i: ['iː', 'ɪ', 'i.', 'i:', 'ɨ', 'ᵻ'],
  iː: ['i', 'i:', 'i.ː', 'ɪː'],
  o: ['o̞', 'oː', 'ɔ', 'o:'],
  oː: ['o', 'ɔː', 'o:'],
  ɔ: ['o', 'ɔː', 'ɒ'],
  ɔː: ['ɔ', 'oː', 'o', 'o:'],
  y: ['yː', 'ʏ', 'ʉ', 'y:', 'ɨ'],
  yː: ['y', 'y:'],
  u: ['uː', 'ʊ', 'u:', 'u.'],
  uː: ['u', 'u:', 'ʊː', 'u.ː'],
  ai: ['aɪ', 'aj', 'ɑɪ', 'aɪə'],
  aɪ: ['ai'],
  ei: ['eɪ', 'ɛɪ'],
  eɪ: ['ei', 'ɛɪ'],
  oi: ['oɪ', 'ɔɪ'],
  ɔɪ: ['oɪ'],
  au: ['aʊ'],
  aʊ: ['au'],
  eu: ['eʊ', 'ɛʊ'],
  eʊ: ['ɛʊ'],
  k: ['kh', 'kʰ', 'c', 'kː'],
  kʰ: ['kh', 'k'],
  t: ['th', 'tʰ', 't̪', 'tː'],
  tʰ: ['th', 't'],
  p: ['ph', 'pʰ', 'pː'],
  pʰ: ['ph', 'p'],
  θ: ['th', 'tʰ'],
  x: ['χ', 'kh', 'kʰ', 'ç', 'X'],
  f: ['ɸ'],
  s: ['s.', 's̪', 'z'],
  z: ['s', 'ʑ'],
  r: ['ɾ', 'ɹ', 'r.', 'ʁ', 'r̝', 'ɽ', 'ɻ'],
  ɾ: ['r', 'ɹ'],
  l: ['ɫ', 'l̩', 'ɭ', 'lː', 'əl'],
  m: ['mʲ'],
  n: ['n̩', 'ɲ', 'nʲ'],
  ŋ: ['n', 'ɴ'],
  ɡ: ['ɣ', 'ɡʲ', 'ɡː'],
  d: ['d̪', 'ð', 'dː'],
  b: ['β', 'bː'],
  h: ['ɦ', 'x', 'ħ'],
}

/** Model vocab uses U+0261 'ɡ'; our IPA uses ASCII 'g'. */
const normalizeSymbol = (s: string) => s.replace(/g/g, 'ɡ')

/** Greedy longest-match tokenization of an IPA string into model tokens. */
export function tokenizeIpa(ipa: string, vocab: Vocab): string[] {
  const s = normalizeSymbol(ipa)
  const out: string[] = []
  let i = 0
  while (i < s.length) {
    let found = ''
    for (let len = Math.min(4, s.length - i); len > 0; len--) {
      const piece = s.slice(i, i + len)
      if (piece in vocab) {
        found = piece
        break
      }
    }
    if (!found) {
      i++ // unknown symbol (e.g. a stray length mark): skip
      continue
    }
    out.push(found)
    i += found.length
  }
  return out
}

export interface Slot {
  /** index into the Unit list this slot belongs to */
  unit: number
  /** the canonical token for display */
  token: string
  /** vocab ids accepted at this position */
  ids: number[]
}

/** Expand expected units into alignment slots with accepted token-id sets. */
export function buildSlots(units: Unit[], vocab: Vocab, lenient = true): Slot[] {
  const slots: Slot[] = []
  units.forEach((u, ui) => {
    const canon = tokenizeIpa(u.ipa, vocab)
    const sets = canon.map((t) => new Set<string>([t]))
    for (const alt of u.alts) {
      const toks = tokenizeIpa(alt, vocab)
      if (toks.length === canon.length) toks.forEach((t, i) => sets[i].add(t))
      // single-token alternate for a two-token sound (e.g. ζ said as plain z):
      // accept it in the slot where it fits best (the last one)
      else if (toks.length === 1 && canon.length === 2) sets[1].add(toks[0])
      // two-token alternate for a one-token sound (e.g. ει said as e+i) is
      // covered by the diphthong tokens / NEAR table instead
    }
    if (lenient) for (const set of sets) for (const t of [...set]) for (const n of NEAR[t] ?? []) set.add(n)
    canon.forEach((t, i) => {
      const ids = [...sets[i]].filter((x) => x in vocab).map((x) => vocab[x])
      slots.push({ unit: ui, token: t, ids })
    })
  })
  return slots
}

/** Row-wise log-softmax of a [T, V] logits matrix. */
export function logSoftmax(logits: Float32Array, T: number, V: number): Float32Array {
  const out = new Float32Array(T * V)
  for (let t = 0; t < T; t++) {
    let max = -Infinity
    for (let v = 0; v < V; v++) max = Math.max(max, logits[t * V + v])
    let sum = 0
    for (let v = 0; v < V; v++) sum += Math.exp(logits[t * V + v] - max)
    const lse = max + Math.log(sum)
    for (let v = 0; v < V; v++) out[t * V + v] = logits[t * V + v] - lse
  }
  return out
}

/** Tokens that are never real phones (special tokens and Mandarin tone marks). */
export function ignoredIds(vocab: Vocab): Set<number> {
  const ids = new Set<number>()
  for (const [tok, id] of Object.entries(vocab)) {
    if (/^<.*>$/.test(tok) || /\d|ɜ|\?\?/.test(tok)) ids.add(id)
  }
  return ids
}

/** Greedy CTC decode, for showing the learner "what the model heard". */
export function greedyDecode(lp: Float32Array, T: number, V: number, vocab: Vocab): string[] {
  const id2tok: string[] = []
  for (const [k, v] of Object.entries(vocab)) id2tok[v] = k
  const blank = vocab['<pad>']
  const skip = ignoredIds(vocab)
  const out: string[] = []
  let prev = -1
  for (let t = 0; t < T; t++) {
    let best = 0
    for (let v = 1; v < V; v++) if (lp[t * V + v] > lp[t * V + best]) best = v
    if (best !== prev && best !== blank && !skip.has(best)) out.push(id2tok[best])
    prev = best
  }
  return out
}

export interface SlotResult {
  slot: Slot
  /** GOP: log p(expected) - log p(best competitor), at the best aligned frame */
  gop: number
  /** what the model heard most strongly in this slot's frames instead (if anything) */
  heard: string | null
  frames: [number, number]
}

/** Viterbi forced alignment of slots to frames (CTC topology), then per-slot GOP. */
export function alignAndScore(lp: Float32Array, T: number, V: number, slots: Slot[], vocab: Vocab): SlotResult[] {
  const S = slots.length
  if (S === 0 || T === 0) return []
  const blank = vocab['<pad>']
  const skip = ignoredIds(vocab)
  const id2tok: string[] = []
  for (const [k, v] of Object.entries(vocab)) id2tok[v] = k

  // emission log-prob for each slot at each frame (max over accepted ids)
  const em = new Float32Array(T * S)
  for (let t = 0; t < T; t++)
    for (let s = 0; s < S; s++) {
      let m = -Infinity
      for (const id of slots[s].ids) m = Math.max(m, lp[t * V + id])
      em[t * S + s] = m
    }

  // states: 0 = blank, 1 = slot0, 2 = blank, 3 = slot1, ... (2S+1 states)
  const N = 2 * S + 1
  const emit = (t: number, n: number) => (n % 2 === 0 ? lp[t * V + blank] : em[t * S + (n - 1) / 2])
  const sameSet = (a: Slot, b: Slot) => a.ids.length === b.ids.length && a.ids.every((x) => b.ids.includes(x))
  let dp = new Float32Array(N).fill(-Infinity)
  const back = new Int32Array(T * N)
  dp[0] = emit(0, 0)
  if (N > 1) dp[1] = emit(0, 1)
  for (let t = 1; t < T; t++) {
    const nd = new Float32Array(N).fill(-Infinity)
    for (let n = 0; n < N; n++) {
      let best = dp[n]
      let arg = n
      if (n >= 1 && dp[n - 1] > best) {
        best = dp[n - 1]
        arg = n - 1
      }
      if (n >= 2 && n % 2 === 1 && !sameSet(slots[(n - 1) / 2], slots[(n - 3) / 2]) && dp[n - 2] > best) {
        best = dp[n - 2]
        arg = n - 2
      }
      nd[n] = best + emit(t, n)
      back[t * N + n] = arg
    }
    dp = nd
  }
  let n = N > 1 && dp[N - 2] > dp[N - 1] ? N - 2 : N - 1
  const path = new Int32Array(T)
  for (let t = T - 1; t >= 0; t--) {
    path[t] = n
    n = back[t * N + n]
  }

  return slots.map((slot, s) => {
    const state = 2 * s + 1
    let first = -1
    let last = -1
    for (let t = 0; t < T; t++)
      if (path[t] === state) {
        if (first < 0) first = t
        last = t
      }
    const accepted = new Set(slot.ids)
    let bestGop = -Infinity
    let heard: string | null = null
    for (let t = first; t <= last && t >= 0; t++) {
      // best competing real phone at this frame
      let comp = -Infinity
      let compId = -1
      for (let v = 0; v < V; v++) {
        if (v === blank || accepted.has(v) || skip.has(v)) continue
        if (lp[t * V + v] > comp) {
          comp = lp[t * V + v]
          compId = v
        }
      }
      const g = em[t * S + s] - comp
      if (g > bestGop) {
        bestGop = g
        heard = g < 0 ? id2tok[compId] : null
      }
    }
    return { slot, gop: bestGop, heard, frames: [first, last] as [number, number] }
  })
}

export interface UnitScore {
  unit: Unit
  /** 0..100 */
  score: number
  verdict: 'good' | 'close' | 'off'
  heard: string | null
}

export interface WordScore {
  /** 0..100 */
  score: number
  units: UnitScore[]
  heard: string[]
}

/**
 * Map a GOP value to 0..100. GOP > 0 means the model prefers the expected
 * phone. Calibrated with scripts/calibrate.ts on Commons recordings: with
 * these values every correct recording scored >= 64 (median 87) while
 * mismatched words scored median 28, and only 10% reached the pass mark of 60.
 */
export const CALIBRATION = { centre: 0, width: 1 }
export const gopToScore = (g: number) =>
  Number.isFinite(g) ? 100 / (1 + Math.exp(-(g - CALIBRATION.centre) / CALIBRATION.width)) : 0

export function scoreWord(
  logits: Float32Array,
  T: number,
  V: number,
  units: Unit[],
  vocab: Vocab,
): WordScore {
  const lp = logSoftmax(logits, T, V)
  const slots = buildSlots(units, vocab)
  const results = alignAndScore(lp, T, V, slots, vocab)
  const unitScores: UnitScore[] = units.map((unit, ui) => {
    const rs = results.filter((r) => r.slot.unit === ui)
    const worst = rs.reduce((a, b) => (b.gop < a.gop ? b : a), rs[0])
    const score = worst ? gopToScore(worst.gop) : 0
    return {
      unit,
      score,
      verdict: score >= 70 ? 'good' : score >= 40 ? 'close' : 'off',
      heard: worst?.heard ?? null,
    }
  })
  const score = unitScores.length ? unitScores.reduce((a, u) => a + u.score, 0) / unitScores.length : 0
  return { score, units: unitScores, heard: greedyDecode(lp, T, V, vocab) }
}
