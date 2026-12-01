// Spike: run a wav2vec2 phoneme recognizer (same runtime the browser uses) on clips.
// usage: node scripts/spike-asr.mjs <model-id> <dtype> <file...>
import { AutoModelForCTC, AutoProcessor, env } from '@huggingface/transformers'
import { execFileSync } from 'node:child_process'
env.cacheDir = '../tools/.hf-cache'
const [model, dtype, ...files] = process.argv.slice(2)
const decode = (f) => {
  const buf = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 })
  return new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4)
}
let t = Date.now()
const vocab = await (await fetch(`https://huggingface.co/${model}/resolve/main/vocab.json`)).json()
const id2tok = Object.fromEntries(Object.entries(vocab).map(([k, v]) => [v, k]))
const processor = await AutoProcessor.from_pretrained(model)
const ctc = await AutoModelForCTC.from_pretrained(model, { dtype })
console.log('load', Date.now() - t, 'ms; vocab', Object.keys(vocab).length)
for (const f of files) {
  t = Date.now()
  const inputs = await processor(decode(f))
  const { logits } = await ctc(inputs)
  const [, T, V] = logits.dims
  const data = logits.data
  const toks = []
  let prev = -1
  for (let i = 0; i < T; i++) {
    let best = 0
    for (let j = 1; j < V; j++) if (data[i * V + j] > data[i * V + best]) best = j
    if (best !== prev && id2tok[best] !== '<pad>') toks.push(id2tok[best])
    prev = best
  }
  console.log(f.split(/[\/]/).pop().padEnd(16), String(Date.now() - t).padStart(5) + 'ms', toks.join(' '))
}
