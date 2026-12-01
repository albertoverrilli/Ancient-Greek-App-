export function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

/** answer + up to n-1 distinct distractors, shuffled */
export function withDistractors(answer: string, pool: string[], n = 4): string[] {
  const others = shuffle([...new Set(pool.filter((x) => x !== answer))]).slice(0, n - 1)
  return shuffle([answer, ...others])
}
