/** Write every Greek string the app can play to ../tools/texts.json (input for TTS generation). */
import { writeFileSync } from 'node:fs'
import { UNITS } from '../src/data/lessons'
import { NAMES, PHRASES, VOCAB } from '../src/data/vocab'

const texts = new Set<string>()
for (const u of UNITS)
  for (const l of u.lessons) {
    l.speak.forEach((w) => texts.add(w))
    for (const it of l.items) {
      texts.add(it.say)
      it.examples.forEach((w) => texts.add(w))
    }
  }
for (const v of VOCAB) texts.add(v.g)
for (const p of PHRASES) texts.add(p.g)
for (const n of NAMES) texts.add(n.g)
const list = [...texts].map((t) => t.normalize('NFC'))
writeFileSync('../tools/texts.json', JSON.stringify(list, null, 1))
console.log(list.length, 'texts')
