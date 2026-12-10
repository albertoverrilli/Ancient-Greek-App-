/**
 * Scholarly romanization of polytonic Greek, as used in philosophy books:
 * ἀλήθεια → alētheia, φύσις → physis, ψυχή → psychē, ῥῆμα → rhēma,
 * ζῷον → zōion, ἄγγελος → angelos. Long vowels η/ω get a macron; accents
 * are dropped; rough breathing becomes h.
 */
const BASE: Record<string, string> = {
  α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'ē', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm',
  ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'ph', χ: 'ch', ψ: 'ps', ω: 'ō',
}
const VOWELS = 'αεηιουω'
const ROUGH = '̔'
const IOTA_SUB = 'ͅ'
const DIAERESIS = '̈'

interface Letter {
  ch: string // lower-case base letter
  upper: boolean
  rough: boolean
  iotaSub: boolean
  diaeresis: boolean
}

function letters(word: string): Letter[] {
  const out: Letter[] = []
  for (const c of word.normalize('NFD')) {
    if (/\p{M}/u.test(c)) {
      const last = out[out.length - 1]
      if (!last) continue
      if (c === ROUGH) last.rough = true
      else if (c === IOTA_SUB) last.iotaSub = true
      else if (c === DIAERESIS) last.diaeresis = true
      continue
    }
    const lower = c.toLowerCase()
    out.push({ ch: lower, upper: lower !== c, rough: false, iotaSub: false, diaeresis: false })
  }
  return out
}

function word(w: string): string {
  const ls = letters(w)
  let s = ''
  for (let i = 0; i < ls.length; i++) {
    const l = ls[i]
    const next = ls[i + 1]
    let piece: string
    if (!(l.ch in BASE)) {
      piece = l.ch
    } else if (l.ch === 'γ' && next && 'γκξχ'.includes(next.ch)) {
      piece = 'n' // γγ ng, γκ nk, γξ nx, γχ nch
    } else if (l.ch === 'υ' && i > 0 && 'αεηο'.includes(ls[i - 1].ch) && !l.diaeresis) {
      piece = 'u' // au, eu, ēu, ou
    } else if (l.ch === 'ρ' && (i === 0 || l.rough)) {
      piece = l.rough ? 'rh' : 'r'
    } else {
      piece = BASE[l.ch]
    }
    if (l.iotaSub) piece += 'i'
    // rough breathing: on the first vowel, or on the second letter of an opening diphthong
    const opensWord = i === 0 || (i === 1 && VOWELS.includes(ls[0].ch))
    if (l.rough && l.ch !== 'ρ' && opensWord) s = 'h' + s
    s += piece
  }
  return ls[0]?.upper ? s[0].toUpperCase() + s.slice(1) : s
}

export function transliterate(text: string): string {
  return text
    .split(/(\s+)/)
    .map((part) => (/\s/.test(part) ? part : word(part)))
    .join('')
}
