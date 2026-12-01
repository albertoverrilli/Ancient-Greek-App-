import { describe, expect, it } from 'vitest'
import { pronounce, bareGreek } from './erasmian'

const ipa = (w: string) => pronounce(w).ipa
const resp = (w: string) => pronounce(w).respell

describe('Erasmian IPA', () => {
  it.each([
    ['ἀλήθεια', 'aˈlɛː.θei.a'],
    ['φύσις', 'ˈfy.sis'],
    ['λόγος', 'ˈlo.gos'],
    ['οὐσία', 'uːˈsi.a'],
    ['εἶναι', 'ˈei.nai'],
    ['ψυχή', 'psyˈxɛː'],
    ['χθών', 'xθɔːn'],
    ['ἄγγελος', 'ˈaŋ.ge.los'],
    ['εὐδαιμονία', 'eu.dai.moˈni.a'],
    ['ὕλη', 'ˈhy.lɛː'],
    ['ἡ', 'hɛː'],
    ['ζῷον', 'ˈdzɔː.on'],
    ['ἐνέργεια', 'eˈner.gei.a'],
    ['τέχνη', 'ˈte.xnɛː'],
    ['ὑποκείμενον', 'hy.poˈkei.me.non'],
    ['ἐντελέχεια', 'en.teˈle.xei.a'],
    ['ῥῆμα', 'ˈrɛː.ma'],
    ['ἄνθρωπος', 'ˈan.θrɔː.pos'],
  ])('%s -> %s', (greek, expected) => {
    expect(ipa(greek)).toBe(expected)
  })

  it('diaeresis breaks a diphthong', () => {
    expect(ipa('ἀΐδιος')).toBe('aˈi.di.os')
  })

  it('iota subscript is silent and lengthens', () => {
    expect(ipa('ᾅδης')).toBe('ˈhaː.dɛːs')
    expect(ipa('ᾠδή')).toBe('ɔːˈdɛː') // smooth breathing, so no h
    expect(ipa('τῇ')).toBe('tɛː')
  })

  it('handles multiple words and elision', () => {
    expect(ipa('τὰ ὄντα')).toBe('ta ˈon.ta')
    expect(ipa('ἀλλ’ οὐ')).toBe('all uː')
  })

  it('capital with breathing on the second vowel of a diphthong', () => {
    expect(ipa('Αἰσχύλος')).toBe('aiˈsxy.los')
  })

  it('respells for English readers', () => {
    expect(resp('ἀλήθεια')).toBe('ah-LAY-thay-ah')
    expect(resp('λόγος')).toBe('LO-gos')
    expect(resp('ψυχή')).toBe('psü-KHAY')
  })

  it('accepted alternates are attached', () => {
    const z = pronounce('ζῷον').units[0]
    expect(z.alts).toContain('z')
  })
})

describe('bareGreek', () => {
  it('strips diacritics and normalizes final sigma', () => {
    expect(bareGreek('Ἀλήθειας')).toBe('αληθειασ')
  })
})
