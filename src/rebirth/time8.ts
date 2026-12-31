import type { Life } from './engine.ts'
export function chapter(s: Life, turn: number) {
  if (!s.arc) return turn + 1
  const i = s.arc.slots.indexOf(turn)
  return i === -1 ? s.seen.length + 1 : i + 1
}
export const numberOf = (s: Life, line: Life['log'][number]) =>
  line.chapter ?? chapter(s, line.turn)
