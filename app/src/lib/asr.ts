/** Main-thread handle on the speech-scoring worker, as a tiny observable store. */
import { useSyncExternalStore } from 'react'
import type { WordScore } from './scoring'

export type AsrStatus =
  | { state: 'off' }
  | { state: 'loading'; loaded: number; total: number }
  | { state: 'ready' }
  | { state: 'error'; message: string }

let status: AsrStatus = { state: 'off' }
const listeners = new Set<() => void>()
const set = (s: AsrStatus) => {
  status = s
  listeners.forEach((l) => l())
}

let worker: Worker | null = null
let nextId = 1
const pending = new Map<number, { resolve: (r: WordScore) => void; reject: (e: Error) => void }>()

function getWorker() {
  if (worker) return worker
  worker = new Worker(new URL('./asr.worker.ts', import.meta.url), { type: 'module' })
  worker.onmessage = (e) => {
    const m = e.data
    if (m.type === 'progress') set({ state: 'loading', loaded: m.loaded, total: m.total })
    else if (m.type === 'ready') set({ state: 'ready' })
    else if (m.type === 'result') {
      pending.get(m.id)?.resolve(m.result)
      pending.delete(m.id)
      set({ state: 'ready' })
    } else if (m.type === 'error') {
      if (m.id !== undefined && pending.has(m.id)) {
        pending.get(m.id)!.reject(new Error(m.message))
        pending.delete(m.id)
      }
      if (status.state !== 'ready') set({ state: 'error', message: m.message })
    }
  }
  return worker
}

const ENABLED_KEY = 'grc.speechEnabled'
export const speechWanted = () => localStorage.getItem(ENABLED_KEY) === '1'

/** Start downloading / loading the model (idempotent). */
export function enableSpeech() {
  localStorage.setItem(ENABLED_KEY, '1')
  if (status.state === 'ready' || status.state === 'loading') return
  set({ state: 'loading', loaded: 0, total: 0 })
  getWorker().postMessage({ type: 'load' })
}

export function scorePronunciation(samples: Float32Array, text: string): Promise<WordScore> {
  const id = nextId++
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    getWorker().postMessage({ type: 'score', id, samples, text }, [samples.buffer])
  })
}

export function useAsrStatus(): AsrStatus {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => status,
  )
}
