import { describe, expect, it } from 'vitest'
import vocabJson from '../data/phonemeVocab.json'
import { pronounce } from './erasmian'
import { alignAndScore, buildSlots, logSoftmax, tokenizeIpa, type Vocab } from './scoring'

const vocab = vocabJson as Vocab

describe('tokenizeIpa', () => {
  it('splits clusters and maps g to the model symbol', () => {
    expect(tokenizeIpa('ks', vocab)).toEqual(['k', 's'])
    expect(tokenizeIpa('g', vocab)).toEqual(['ɡ'])
    expect(tokenizeIpa('ɛː', vocab)).toEqual(['ɛː'])
    expect(tokenizeIpa('dz', vocab)).toEqual(['d', 'z'])
  })
})

describe('buildSlots', () => {
  it('accepts Erasmian alternates (θ said as tʰ)', () => {
    const [slot] = buildSlots(pronounce('θεός').units.slice(0, 1), vocab)
    expect(slot.ids).toContain(vocab['θ'])
    expect(slot.ids).toContain(vocab['tʰ'])
  })
})

/** Build a fake logits matrix whose argmax spells the given tokens (with blanks between). */
function fakeLogits(tokens: string[]) {
  const V = Object.keys(vocab).length
  const seq: number[] = []
  for (const t of tokens) seq.push(vocab['<pad>'], vocab[t], vocab[t])
  seq.push(vocab['<pad>'])
  const T = seq.length
  const logits = new Float32Array(T * V).fill(-5)
  seq.forEach((id, t) => (logits[t * V + id] = 8))
  return { lp: logSoftmax(logits, T, V), T, V }
}

describe('alignAndScore', () => {
  it('scores a matching utterance positively and a wrong sound negatively', () => {
    const units = pronounce('λόγος').units
    const slots = buildSlots(units, vocab)
    const good = fakeLogits(['l', 'o', 'ɡ', 'o', 's'])
    expect(alignAndScore(good.lp, good.T, good.V, slots, vocab).every((r) => r.gop > 0)).toBe(true)

    const bad = fakeLogits(['l', 'o', 'd', 'o', 's']) // said d instead of g
    const res = alignAndScore(bad.lp, bad.T, bad.V, slots, vocab)
    const g = res.find((r) => r.slot.token === 'ɡ')!
    expect(g.gop).toBeLessThan(0)
    expect(g.heard).toBe('d')
    expect(res.filter((r) => r.slot.token !== 'ɡ').every((r) => r.gop > 0)).toBe(true)
  })
})
