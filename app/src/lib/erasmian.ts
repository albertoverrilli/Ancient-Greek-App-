/**
 * Polytonic Ancient Greek -> Erasmian pronunciation.
 *
 * The scheme follows the common English-speaking classroom Erasmian
 * (close to what espeak-ng's `grc` voice produces, which we use for TTS):
 *
 *   α a / aː   ε e   η ɛː   ι i / iː   ο o   υ y / yː   ω ɔː
 *   αι ai  ει ei  οι oi  υι yi  αυ au  ευ eu  ηυ ɛːu  ου uː
 *   β b  γ g (ŋ before γ κ ξ χ)  δ d  ζ dz  θ θ  κ k  λ l  μ m  ν n
 *   ξ ks  π p  ρ r  σ/ς s  τ t  φ f  χ x  ψ ps
 *   rough breathing = h;  iota subscript is silent (ᾳ = aː)
 *   stress falls on the syllable carrying the written accent.
 *
 * Erasmian is a family of conventions, not one standard, so each sound also
 * lists `alts`: other pronunciations a teacher would accept. The speech
 * scorer gives full credit for those.
 */

export type UnitKind = 'C' | 'V'

export interface Unit {
  /** canonical IPA for this sound */
  ipa: string
  /** other accepted Erasmian realizations */
  alts: string[]
  kind: UnitKind
  /** the Greek letters this sound came from (with diacritics) */
  greek: string
}

export interface Syllable {
  units: Unit[]
  stressed: boolean
  ipa: string
  respell: string
}

export interface Pronunciation {
  text: string
  /** one entry per word */
  words: { greek: string; syllables: Syllable[] }[]
  /** IPA with stress marks and syllable dots, words separated by spaces */
  ipa: string
  /** English-friendly respelling, e.g. "ah-LAY-thay-ah" */
  respell: string
  /** flat list of sounds, for scoring */
  units: Unit[]
}

// ---- combining diacritics (after NFD) ----
const SMOOTH = '̓'
const ROUGH = '̔'
const ACUTE = '́'
const GRAVE = '̀'
const CIRCUMFLEX = '͂'
const IOTA_SUB = 'ͅ'
const DIAERESIS = '̈'
const MACRON = '̄'
const BREVE = '̆'
const KORONIS = '̓' // looks like smooth breathing, used in crasis
const ACCENTS = [ACUTE, GRAVE, CIRCUMFLEX]

interface Letter {
  base: string // lowercase base letter
  marks: Set<string>
  raw: string // original text incl. diacritics
}

const VOWELS = new Set(['α', 'ε', 'η', 'ι', 'ο', 'υ', 'ω'])

const VOWEL_IPA: Record<string, { short: string; long: string; alts?: string[] }> = {
  α: { short: 'a', long: 'aː' },
  ε: { short: 'e', long: 'e' },
  η: { short: 'ɛː', long: 'ɛː', alts: ['eː', 'e', 'ɛ', 'ei'] },
  ι: { short: 'i', long: 'iː' },
  ο: { short: 'o', long: 'o' },
  υ: { short: 'y', long: 'yː', alts: ['u', 'uː', 'i', 'iː'] },
  ω: { short: 'ɔː', long: 'ɔː', alts: ['oː', 'o', 'ɔ'] },
}

const DIPHTHONGS: Record<string, { ipa: string; alts: string[] }> = {
  αι: { ipa: 'ai', alts: ['aɪ', 'aj', 'e', 'ɛ'] },
  ει: { ipa: 'ei', alts: ['eː', 'eɪ', 'ej', 'iː', 'i'] },
  οι: { ipa: 'oi', alts: ['ɔɪ', 'oɪ', 'oj', 'y', 'i'] },
  υι: { ipa: 'yi', alts: ['yj', 'ui', 'wi', 'i'] },
  αυ: { ipa: 'au', alts: ['aʊ', 'aw', 'av', 'af'] },
  ευ: { ipa: 'eu', alts: ['eʊ', 'ew', 'ju', 'juː', 'ev', 'ef'] },
  ηυ: { ipa: 'ɛːu', alts: ['eːu', 'eu', 'eʊ', 'iv', 'if'] },
  ου: { ipa: 'uː', alts: ['u', 'ʊ'] },
  ωυ: { ipa: 'ɔːu', alts: ['oːu', 'ou'] },
}

const CONSONANT_IPA: Record<string, { ipa: string; alts: string[] }> = {
  β: { ipa: 'b', alts: ['v'] },
  γ: { ipa: 'g', alts: ['ɡ', 'ɣ'] },
  δ: { ipa: 'd', alts: ['ð'] },
  ζ: { ipa: 'dz', alts: ['zd', 'z'] },
  θ: { ipa: 'θ', alts: ['tʰ', 't'] },
  κ: { ipa: 'k', alts: [] },
  λ: { ipa: 'l', alts: [] },
  μ: { ipa: 'm', alts: [] },
  ν: { ipa: 'n', alts: [] },
  ξ: { ipa: 'ks', alts: [] },
  π: { ipa: 'p', alts: [] },
  ρ: { ipa: 'r', alts: ['ɾ', 'ɹ', 'r̥'] },
  σ: { ipa: 's', alts: ['z'] },
  τ: { ipa: 't', alts: [] },
  φ: { ipa: 'f', alts: ['pʰ', 'p'] },
  χ: { ipa: 'x', alts: ['kʰ', 'k', 'ç', 'h'] },
  ψ: { ipa: 'ps', alts: [] },
}

/** Rough English respelling for each IPA sound. */
const RESPELL: Record<string, string> = {
  a: 'ah', aː: 'aah', e: 'eh', ɛː: 'ay', i: 'ee', iː: 'ee', o: 'o', ɔː: 'aw', y: 'ü', yː: 'üü',
  ai: 'eye', ei: 'ay', oi: 'oy', yi: 'üee', au: 'ow', eu: 'eh-oo', ɛːu: 'ay-oo', uː: 'oo', ɔːu: 'aw-oo',
  b: 'b', g: 'g', ŋ: 'ng', d: 'd', dz: 'dz', θ: 'th', k: 'k', l: 'l', m: 'm', n: 'n', ks: 'x', p: 'p',
  r: 'r', s: 's', t: 't', f: 'f', x: 'kh', ps: 'ps', h: 'h',
}

function toLetters(word: string): Letter[] {
  const out: Letter[] = []
  for (const ch of word.normalize('NFD')) {
    if (/\p{M}/u.test(ch)) {
      const last = out[out.length - 1]
      if (last) {
        last.marks.add(ch === KORONIS ? SMOOTH : ch)
        last.raw += ch
      }
      continue
    }
    let base = ch.toLowerCase()
    if (base === 'ς' || base === 'ϲ') base = 'σ'
    out.push({ base, marks: new Set(), raw: ch })
  }
  return out
}

const isAccented = (l: Letter) => ACCENTS.some((a) => l.marks.has(a))

/** Turn one word into a flat list of sound units, remembering which unit holds the accent. */
function wordToUnits(word: string): { units: Unit[]; accentUnit: number } {
  const letters = toLetters(word).filter((l) => VOWELS.has(l.base) || l.base in CONSONANT_IPA)
  const units: Unit[] = []
  let accentUnit = -1

  for (let i = 0; i < letters.length; i++) {
    const l = letters[i]
    const next = letters[i + 1]

    if (VOWELS.has(l.base)) {
      // diphthong? second vowel carries any diacritics, and has no diaeresis
      const pair = next ? l.base + next.base : ''
      // (Ionic ωυ, as in ὡυτή, carries its breathing on the first vowel)
      const breathingOnFirst = l.marks.has(SMOOTH) || l.marks.has(ROUGH)
      const isDiph =
        next &&
        pair in DIPHTHONGS &&
        !next.marks.has(DIAERESIS) &&
        !l.marks.has(IOTA_SUB) &&
        !isAccented(l) &&
        (!breathingOnFirst || pair === 'ωυ')
      const group = isDiph ? [l, next] : [l]
      const rough = group.some((g) => g.marks.has(ROUGH))
      if (rough) units.push({ ipa: 'h', alts: [], kind: 'C', greek: '' })

      let ipa: string
      let alts: string[]
      if (isDiph) {
        ;({ ipa, alts } = DIPHTHONGS[pair])
        i++
      } else {
        const v = VOWEL_IPA[l.base]
        const long = l.marks.has(CIRCUMFLEX) || l.marks.has(IOTA_SUB) || l.marks.has(MACRON)
        ipa = long && !l.marks.has(BREVE) ? v.long : v.short
        const shortLong = [v.short, v.long].filter((x) => x !== ipa)
        alts = [...new Set([...shortLong, ...(v.alts ?? [])])]
      }
      if (group.some(isAccented)) accentUnit = units.length
      units.push({ ipa, alts, kind: 'V', greek: group.map((g) => g.raw).join('') })
      continue
    }

    // consonants
    if (l.base === 'γ' && next && ['γ', 'κ', 'ξ', 'χ'].includes(next.base)) {
      units.push({ ipa: 'ŋ', alts: ['n', 'g', 'ɡ'], kind: 'C', greek: l.raw })
      continue
    }
    const c = CONSONANT_IPA[l.base]
    units.push({ ipa: c.ipa, alts: c.alts, kind: 'C', greek: l.raw })
  }
  return { units, accentUnit }
}

const LIQUID_NASAL = new Set(['l', 'r', 'm', 'n', 'ŋ'])

/** Split units into syllables: one vowel nucleus each. */
function syllabify(units: Unit[], accentUnit: number): Syllable[] {
  const vowelIdx = units.map((u, i) => (u.kind === 'V' ? i : -1)).filter((i) => i >= 0)
  if (vowelIdx.length === 0) return [mkSyl(units, false)]

  // boundaries[i] = index where syllable i starts
  const starts: number[] = [0]
  for (let v = 1; v < vowelIdx.length; v++) {
    const prev = vowelIdx[v - 1]
    const cur = vowelIdx[v]
    const cluster = units.slice(prev + 1, cur)
    let split: number
    if (cluster.length <= 1) {
      split = prev + 1 // V.CV or V.V
    } else {
      const c1 = cluster[0].ipa
      const c2 = cluster[1].ipa
      // geminates and liquid/nasal + C split after the first consonant
      split = c1 === c2 || LIQUID_NASAL.has(c1) ? prev + 2 : prev + 1
      // 'h' from a mid-word rough breathing belongs to the next syllable
    }
    starts.push(split)
  }
  const syls: Syllable[] = []
  for (let s = 0; s < starts.length; s++) {
    const from = starts[s]
    const to = s + 1 < starts.length ? starts[s + 1] : units.length
    syls.push(mkSyl(units.slice(from, to), accentUnit >= from && accentUnit < to))
  }
  return syls
}

function mkSyl(units: Unit[], stressed: boolean): Syllable {
  const ipa = units.map((u) => u.ipa).join('')
  let respell = units.map((u) => RESPELL[u.ipa] ?? u.ipa).join('')
  if (stressed) respell = respell.toUpperCase()
  return { units, stressed, ipa, respell }
}

export function pronounce(text: string): Pronunciation {
  const rawWords = text
    .replace(/[’'ʼ᾽]/g, '') // elision marks
    .split(/[\s,.;·:!?()[\]—–-]+/u)
    .filter((w) => w.length > 0)

  const words = rawWords.map((greek) => {
    const { units, accentUnit } = wordToUnits(greek)
    return { greek, syllables: syllabify(units, accentUnit) }
  })

  const ipa = words
    .map((w) => {
      const multi = w.syllables.length > 1
      return w.syllables.map((s, i) => (s.stressed && multi ? 'ˈ' : i > 0 ? '.' : '') + s.ipa).join('')
    })
    .join(' ')
  const respell = words.map((w) => w.syllables.map((s) => s.respell).join('-')).join(' ')
  const units = words.flatMap((w) => w.syllables.flatMap((s) => s.units))
  return { text, words, ipa, respell, units }
}

/** Strip diacritics for search/matching ("ἀλήθεια" -> "αληθεια"). */
export function bareGreek(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/ς/g, 'σ')
}
