import { clubs } from './seasons.ts'
import { keepsakes, type Relic } from './forks.ts'
import { birth, step, type Action, type Life, type Start } from './engine.ts'
export const bookKey = 'yba:rebirth:book:1'
export type RecordLife = { start: Start; moves: Action[] }
export type Book = { nextRelic?: Relic; version: 1; current?: RecordLife; past: RecordLife[] }
export function record(s: Life): RecordLife {
  return { start: s.start, moves: s.moves }
}
// Replay legal moves, never accept player stats or user-supplied HTML as state.
export function restore({ start, moves }: RecordLife) {
  const valid = (v: number, max: number) => Number.isInteger(v) && v >= -1 && v < max
  if (
    !start ||
    (start.edition !== undefined &&
      ((start.edition !== 6 && start.edition !== 7 && start.edition !== 8) ||
        start.story !== 3 ||
        (start.era !== 3 && start.nba === undefined))) ||
    (start.story !== undefined && start.story !== 2 && start.story !== 3) ||
    (start.relic !== undefined &&
      (start.story !== 3 || !['ticket', 'ring', 'shoes'].includes(start.relic))) ||
    typeof start.name !== 'string' ||
    !start.name.trim() ||
    start.name.length > 16 ||
    !Number.isInteger(start.seed) ||
    start.seed < 0 ||
    start.seed > 0xffffffff ||
    !valid(start.origin, 4) ||
    !valid(start.era, 4) ||
    !valid(start.system, 3) ||
    (start.previous !== undefined &&
      (start.story !== 3 ||
        !Array.isArray(start.previous) ||
        (start.edition === 8
          ? start.previous.length < 1 || start.previous.length > 101
          : start.edition === 7
            ? start.previous.length < 1 || start.previous.length > 96
            : start.previous.length !== 60) ||
        start.previous.some((x) => typeof x !== 'string' || !/^[a-zA-Z0-9]{1,32}$/.test(x)))) ||
    (start.nba !== undefined &&
      (start.story !== 3 || start.era === 3 || !valid(start.nba, clubs[start.era]?.length ?? 0))) ||
    !Array.isArray(moves) ||
    moves.length > (start.edition === 7 || start.edition === 8 ? 240 : 140)
  )
    throw Error('无法识别重生记录')
  return moves.reduce((s: Life, a: Action) => {
    if (typeof a !== 'string') throw Error('行动无效')
    return step(s, a)
  }, birth(start))
}
export function parseBook(text: string): Book {
  const data = JSON.parse(text)
  if (data?.version !== 1 || !Array.isArray(data.past) || data.past.length > 20)
    throw Error('版本不兼容')
  const past = data.past.map((r: RecordLife) => {
    const s = restore(r)
    if (!s.ending) throw Error('未完结的档案')
    return record(s)
  })
  const nextRelic =
    !data.current &&
    past.length &&
    data.nextRelic &&
    keepsakes(restore(past[0])).includes(data.nextRelic)
      ? data.nextRelic
      : undefined
  return {
    version: 1,
    ...(nextRelic ? { nextRelic } : {}),
    current: data.current ? record(restore(data.current)) : undefined,
    past,
  }
}
export function remember(book: Book, s: Life): Book {
  return s.ending
    ? { version: 1, past: [record(s), ...book.past].slice(0, 20) }
    : { version: 1, past: book.past, current: record(s) }
}
