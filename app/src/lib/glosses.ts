import { LESSON_GLOSSES } from '../data/lessons'
import { NAMES, PHRASES, VOCAB } from '../data/vocab'

const nfc = (s: string) => s.normalize('NFC')

const GLOSS = new Map<string, string>()
for (const [g, en] of Object.entries(LESSON_GLOSSES)) GLOSS.set(nfc(g), en)
for (const n of NAMES) GLOSS.set(nfc(n.g), n.en)
for (const p of PHRASES) GLOSS.set(nfc(p.g), p.en)
for (const v of VOCAB) GLOSS.set(nfc(v.g), v.en)

/** Split "word, reason, account" into senses, ignoring commas inside brackets. */
export function splitSenses(en: string): string[] {
  const out: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of en) {
    if (ch === '(' || ch === '[') depth++
    if (ch === ')' || ch === ']') depth--
    if (ch === ',' && depth === 0) {
      out.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

/** Up to 3 English meanings for a Greek word or phrase (empty if unknown). */
export function glossesFor(greek: string, max = 3): string[] {
  const en = GLOSS.get(nfc(greek))
  if (!en) return []
  // a phrase's translation is one sentence: don't split it on commas
  if (PHRASES.some((p) => nfc(p.g) === nfc(greek))) return [en]
  return splitSenses(en).slice(0, max)
}
