/** Microphone capture -> 16 kHz mono Float32Array (what wav2vec2 expects). */

export interface Recording {
  samples: Float32Array
  /** playable URL of the raw recording, for "hear yourself" */
  url: string
}

export class Recorder {
  private stream: MediaStream | null = null
  private rec: MediaRecorder | null = null
  private chunks: Blob[] = []
  private timer: number | undefined

  static supported() {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'
  }

  async start(maxMs = 5000, onAutoStop?: () => void) {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    })
    this.chunks = []
    this.rec = new MediaRecorder(this.stream)
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data)
    this.rec.start()
    this.timer = window.setTimeout(() => onAutoStop?.(), maxMs)
  }

  async stop(): Promise<Recording> {
    window.clearTimeout(this.timer)
    const rec = this.rec
    if (!rec) throw new Error('not recording')
    const done = new Promise<void>((r) => (rec.onstop = () => r()))
    rec.stop()
    await done
    this.stream?.getTracks().forEach((t) => t.stop())
    this.rec = null
    const blob = new Blob(this.chunks, { type: rec.mimeType })
    const samples = await to16kMono(await blob.arrayBuffer())
    return { samples: trimSilence(samples), url: URL.createObjectURL(blob) }
  }

  cancel() {
    window.clearTimeout(this.timer)
    try {
      this.rec?.stop()
    } catch {
      /* already stopped */
    }
    this.stream?.getTracks().forEach((t) => t.stop())
    this.rec = null
  }
}

async function to16kMono(buf: ArrayBuffer): Promise<Float32Array> {
  const ctx = new AudioContext()
  const decoded = await ctx.decodeAudioData(buf)
  await ctx.close()
  const len = Math.ceil(decoded.duration * 16000)
  const off = new OfflineAudioContext(1, Math.max(len, 1), 16000)
  const src = off.createBufferSource()
  src.buffer = decoded
  src.connect(off.destination)
  src.start()
  const out = await off.startRendering()
  return out.getChannelData(0).slice()
}

/** Drop leading/trailing near-silence (keeps 0.15 s padding) and peak-normalize. */
export function trimSilence(x: Float32Array, sr = 16000): Float32Array {
  const win = Math.floor(sr * 0.02)
  let peak = 0
  for (const v of x) peak = Math.max(peak, Math.abs(v))
  if (peak < 1e-4) return x
  const thr = peak * 0.06
  const rms = (i: number) => {
    let s = 0
    for (let j = i; j < Math.min(i + win, x.length); j++) s += x[j] * x[j]
    return Math.sqrt(s / win)
  }
  let start = 0
  while (start < x.length && rms(start) < thr) start += win
  let end = x.length
  while (end > start && rms(Math.max(0, end - win)) < thr) end -= win
  const pad = Math.floor(sr * 0.15)
  const out = x.slice(Math.max(0, start - pad), Math.min(x.length, end + pad))
  const gain = 0.9 / peak
  for (let i = 0; i < out.length; i++) out[i] *= gain
  return out
}
