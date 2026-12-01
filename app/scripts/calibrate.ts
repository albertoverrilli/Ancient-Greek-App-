/**
 * Calibrate / sanity-check the pronunciation scorer on real recordings.
 *
 * For every human clip we score it against its own word (should be high)
 * and against other words (should be low), then report how well the score
 * separates the two. Run:  npx tsx scripts/calibrate.ts [model] [dtype]
 */
import { AutoModelForCTC, AutoProcessor, env } from '@huggingface/transformers'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pronounce } from '../src/lib/erasmian'
import { alignAndScore, buildSlots, greedyDecode, logSoftmax, type Vocab } from '../src/lib/scoring'

env.cacheDir = '../tools/.hf-cache'
const model = process.argv[2] ?? 'qnighy/wav2vec2-xlsr-53-espeak-cv-ft-ONNX'
const dtype = (process.argv[3] ?? 'q4') as 'q4'
const vocab: Vocab = JSON.parse(readFileSync('src/data/phonemeVocab.json', 'utf8'))
const clips: { word: string; file: string; style: string }[] = JSON.parse(readFileSync(process.argv[4] ?? 'src/data/humanAudio.json', 'utf8'))

const decode = (f: string) => {
  const buf = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], {
    maxBuffer: 1 << 26,
  })
  return new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4)
}

const processor = await AutoProcessor.from_pretrained(model)
const ctc = await AutoModelForCTC.from_pretrained(model, { dtype })

type Out = { lp: Float32Array; T: number; V: number }
const outs: Out[] = []
for (const c of clips) {
  const { logits } = await ctc(await processor(decode('public/' + c.file)))
  const [, T, V] = logits.dims as number[]
  outs.push({ lp: logSoftmax(logits.data as Float32Array, T, V), T, V })
}

/** word-level score = mean over units of the worst slot GOP, clipped */
function wordGop(o: Out, word: string) {
  const units = pronounce(word).units
  const res = alignAndScore(o.lp, o.T, o.V, buildSlots(units, vocab), vocab)
  const perUnit = units.map((_, ui) => Math.min(...res.filter((r) => r.slot.unit === ui).map((r) => r.gop)))
  return perUnit.reduce((a, b) => a + Math.max(-8, Math.min(8, b)), 0) / perUnit.length
}

const pos: number[] = []
const neg: number[] = []
clips.forEach((c, i) => {
  const own = wordGop(outs[i], c.word)
  pos.push(own)
  const others = clips.filter((d) => d.word !== c.word).map((d) => wordGop(outs[i], d.word))
  neg.push(...others)
  const rank = others.filter((x) => x >= own).length
  console.log(
    c.word.padEnd(14),
    c.style.slice(0, 5).padEnd(6),
    own.toFixed(2).padStart(6),
    `rank ${rank + 1}/${others.length + 1}`.padEnd(12),
    pronounce(c.word).ipa.padEnd(16),
    greedyDecode(outs[i].lp, outs[i].T, outs[i].V, vocab).join(' '),
  )
})
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length
// AUC: probability a correct pair outscores an incorrect pair
let wins = 0
for (const p of pos) for (const n of neg) wins += p > n ? 1 : p === n ? 0.5 : 0
console.log(`\nmean GOP own=${mean(pos).toFixed(2)} other=${mean(neg).toFixed(2)}  AUC=${(wins / (pos.length * neg.length)).toFixed(3)}`)
const sorted = [...pos].sort((a, b) => a - b)
console.log('own-word GOP quartiles', [0.1, 0.25, 0.5, 0.75].map((q) => sorted[Math.floor(q * sorted.length)].toFixed(2)).join(' '))
const sn = [...neg].sort((a, b) => a - b)
console.log('other-word GOP quartiles', [0.5, 0.75, 0.9, 0.95].map((q) => sn[Math.floor(q * sn.length)].toFixed(2)).join(' '))

// ---- choose the logistic GOP -> 0..100 mapping and check the pass mark (60) ----
function unitGops(o: Out, word: string) {
  const units = pronounce(word).units
  const res = alignAndScore(o.lp, o.T, o.V, buildSlots(units, vocab), vocab)
  return units.map((_, ui) => Math.min(...res.filter((r) => r.slot.unit === ui).map((r) => r.gop)))
}
const ownU = clips.map((c, i) => unitGops(outs[i], c.word))
const otherU = clips.flatMap((c, i) => clips.filter((d) => d.word !== c.word).map((d) => unitGops(outs[i], d.word)))
for (const [centre, width] of [[-1, 1.2], [-0.5, 1], [0, 1], [-0.5, 0.8], [0.5, 1]]) {
  const sc = (gs: number[]) => gs.reduce((a, g) => a + 100 / (1 + Math.exp(-(g - centre) / width)), 0) / gs.length
  const own = ownU.map(sc).sort((a, b) => a - b)
  const oth = otherU.map(sc).sort((a, b) => a - b)
  const passOwn = own.filter((s) => s >= 60).length / own.length
  const passOth = oth.filter((s) => s >= 60).length / oth.length
  console.log(`centre ${centre} width ${width}: own min/med ${own[0].toFixed(0)}/${own[own.length >> 1].toFixed(0)}  other med/p90/max ${oth[oth.length >> 1].toFixed(0)}/${oth[Math.floor(oth.length * 0.9)].toFixed(0)}/${oth[oth.length - 1].toFixed(0)}  pass own ${(passOwn * 100).toFixed(0)}% other ${(passOth * 100).toFixed(0)}%`)
}
