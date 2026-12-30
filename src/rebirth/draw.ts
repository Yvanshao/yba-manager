import type { Start } from './engine.ts'

// Separate random streams for identity, scheduling and on-court rolls.
// Mixing the seed first avoids adjacent seeds producing nearly identical first draws.
export function roll(seed: number, turn: number, key: number) {
  let x = seed ^ Math.imul(turn + 1, 0x9e3779b9) ^ Math.imul(key, 0x85ebca6b)
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}
export function lottery<T>(entries: T[], weight: (a: T) => number, n: number) {
  const weights = entries.map(weight)
  let cursor = weights.reduce((a, b) => a + b, 0) * n
  for (let i = 0; i < weights.length; i++) if ((cursor -= weights[i]) < 0) return entries[i]
  return undefined
}
export function pathFor(start: Start) {
  const x = roll(start.seed, 0, 712)
  const last = start.previous?.[0]
  if (
    last !== 'start' &&
    !start.previous?.includes('ticket') &&
    x < (start.system === 1 ? 0.035 : 0.016)
  )
    return 'ticket'
  if (last !== 'radioDay' && x >= 0.04 && x < 0.125) return 'radio'
  if (last !== 'shadow' && x >= 0.125 && x < 0.21) return 'shadow'
  return 'open'
}
