/** Compare our Erasmian IPA with espeak-ng grc output; print the words that differ most. */
import { readFileSync } from 'node:fs'
import { pronounce } from '../src/lib/erasmian'
const es: Record<string, string> = JSON.parse(readFileSync('../tools/espeak_ipa.json', 'utf8'))
// collapse the known, intentional convention differences before comparing
const norm = (s: string) =>
  s.replace(/[ˈˌ.\s]/g, '').replace(/ː/g, '').replace(/ɡ/g, 'g').replace(/aɪ/g, 'ai').replace(/eʊ/g, 'eu').replace(/aʊ/g, 'au')
    .replace(/ɔɪ/g, 'oi').replace(/ei/g, 'e').replace(/dz/g, 'z').replace(/ɛ/g, 'e').replace(/ɔ/g, 'o').replace(/[ʊ]/g, 'u')
function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
const rows = Object.entries(es).map(([g, e]) => {
  const ours = pronounce(g).ipa
  return { g, ours, e, d: lev(norm(ours), norm(e)) }
}).filter((r) => r.d > 0).sort((a, b) => b.d - a.d)
for (const r of rows.slice(0, 40)) console.log(String(r.d).padStart(2), r.g.padEnd(24), r.ours.padEnd(30), r.e)
console.log(rows.length, 'of', Object.keys(es).length, 'differ after normalization')
