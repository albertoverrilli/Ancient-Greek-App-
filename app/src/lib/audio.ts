import ttsAudio from '../data/ttsAudio.json'
import humanAudio from '../data/humanAudio.json'

export interface HumanClip {
  word: string
  file: string
  speaker: string
  style: string
  license: string
  source: string
}

const TTS = ttsAudio as Record<string, string>
const HUMAN = humanAudio as HumanClip[]
const base = import.meta.env.BASE_URL

export const ttsUrl = (text: string): string | null => {
  const f = TTS[text.normalize('NFC')]
  return f ? base + f : null
}

export const humanClips = (text: string): HumanClip[] =>
  HUMAN.filter((c) => c.word.normalize('NFC') === text.normalize('NFC')).map((c) => ({ ...c, file: base + c.file }))

export const STYLE_LABEL: Record<string, string> = {
  'reconstructed-attic': 'Reconstructed Attic (not Erasmian)',
  unspecified: 'Style not stated',
}

let current: HTMLAudioElement | null = null

export function playUrl(url: string, rate = 1): Promise<void> {
  current?.pause()
  const a = new Audio(url)
  a.playbackRate = rate
  current = a
  return new Promise((resolve) => {
    a.onended = () => resolve()
    a.onerror = () => resolve()
    a.play().catch(() => resolve())
  })
}

export function playText(text: string, rate = 1): Promise<void> {
  const url = ttsUrl(text)
  return url ? playUrl(url, rate) : Promise.resolve()
}
