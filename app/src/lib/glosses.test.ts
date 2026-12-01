import { describe, expect, it } from 'vitest'
import { glossesFor, splitSenses } from './glosses'

describe('glossesFor', () => {
  it('gives up to three senses for vocabulary words', () => {
    expect(glossesFor('ψυχή')).toEqual(['soul', 'life', 'breath'])
    expect(glossesFor('λόγος')).toEqual(['word', 'reason', 'account'])
  })
  it('covers lesson-only words and names', () => {
    expect(glossesFor('ἄγγελος')).toEqual(['messenger', 'angel'])
    expect(glossesFor('Πλάτων')).toEqual(['Plato'])
  })
  it('keeps a phrase translation whole', () => {
    expect(glossesFor('πόλεμος πάντων μὲν πατήρ ἐστι')).toEqual(['war is the father of all'])
  })
  it('returns nothing for unknown text', () => {
    expect(glossesFor('βα')).toEqual([])
  })
})

describe('splitSenses', () => {
  it('ignores commas inside brackets', () => {
    expect(splitSenses('a (b, c), d')).toEqual(['a (b, c)', 'd'])
  })
})
