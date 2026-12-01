/// <reference lib="webworker" />
/**
 * Runs the phoneme recognizer off the main thread and scores pronunciation.
 * The model (~200-250 MB) downloads once and is cached by the browser.
 */
import { AutoModelForCTC, AutoProcessor, env, type PreTrainedModel, type Processor } from '@huggingface/transformers'
import { pronounce } from './erasmian'
import { scoreWord, type Vocab } from './scoring'
import vocabJson from '../data/phonemeVocab.json'
import { MODEL } from './modelConfig'

env.allowLocalModels = false

const vocab = vocabJson as Vocab
let processor: Processor | null = null
let model: PreTrainedModel | null = null
let loading: Promise<void> | null = null

type In = { type: 'load' } | { type: 'score'; id: number; samples: Float32Array; text: string }

const post = (m: unknown) => (self as unknown as Worker).postMessage(m)

async function load() {
  if (model) return
  if (!loading) {
    loading = (async () => {
      const progress: Record<string, { loaded: number; total: number }> = {}
      const cb = (p: { status: string; file?: string; loaded?: number; total?: number }) => {
        if (p.status === 'progress' && p.file) {
          progress[p.file] = { loaded: p.loaded ?? 0, total: p.total ?? 0 }
          const loaded = Object.values(progress).reduce((a, b) => a + b.loaded, 0)
          const total = Object.values(progress).reduce((a, b) => a + b.total, 0)
          post({ type: 'progress', loaded, total })
        }
      }
      processor = await AutoProcessor.from_pretrained(MODEL.id, { progress_callback: cb })
      const hasGpu = 'gpu' in navigator && !!(await (navigator as Navigator & { gpu: { requestAdapter(): Promise<unknown> } }).gpu.requestAdapter().catch(() => null))
      try {
        model = await AutoModelForCTC.from_pretrained(MODEL.id, {
          dtype: MODEL.dtype,
          device: hasGpu ? 'webgpu' : 'wasm',
          progress_callback: cb,
        })
      } catch (e) {
        if (!hasGpu) throw e
        model = await AutoModelForCTC.from_pretrained(MODEL.id, { dtype: MODEL.dtype, device: 'wasm', progress_callback: cb })
      }
      // warm up so the first real attempt is fast
      await model(await processor(new Float32Array(16000)))
    })()
  }
  await loading
}

self.onmessage = async (e: MessageEvent<In>) => {
  const msg = e.data
  try {
    if (msg.type === 'load') {
      await load()
      post({ type: 'ready' })
    } else if (msg.type === 'score') {
      await load()
      const inputs = await processor!(msg.samples)
      const { logits } = await model!(inputs)
      const [, T, V] = logits.dims as number[]
      const data = (logits.data instanceof Float32Array ? logits.data : Float32Array.from(logits.data as ArrayLike<number>))
      const result = scoreWord(data, T, V, pronounce(msg.text).units, vocab)
      post({ type: 'result', id: msg.id, result })
    }
  } catch (err) {
    loading = null
    post({ type: 'error', id: 'id' in msg ? msg.id : undefined, message: String((err as Error)?.message ?? err) })
  }
}
