import test from 'node:test'
import assert from 'node:assert/strict'
import {
  birth,
  step,
  autoChoice,
  gameContext,
  blocked,
  interpret,
  special,
  type Life,
} from '../src/rebirth/engine.ts'
import { cards } from '../src/rebirth/cards.ts'
import { parseBook, record, restore, remember } from '../src/rebirth/save.ts'

const start = (seed = 10, era = 2) => birth({ name: '球员', seed, era, origin: -1, system: -1 })
const play = (s: Life, n = 60) => {
  while (s.turn < n) s = step(s, autoChoice(s))
  return s
}
test('regular decks have distinct ids, two decisions and a solvent option', () => {
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length)
  for (const c of cards) {
    assert.notEqual(c.left[0], c.right[0])
    assert.ok([c.left, c.right].some(([, e]) => (e.cash ?? 0) >= 0))
  }
})
test('draws spend tickets once and replay preserves the active card, NPCs and pending choices', () => {
  const s = start(),
    next = step(s, 'draw')
  assert.equal(next.turn, s.turn)
  assert.equal(next.tickets, 0)
  assert.notDeepEqual(s.skills, next.skills)
  assert.throws(() => step(next, 'draw'))
  const middle = play(next, 23)
  assert.deepEqual(restore(record(middle)), middle)
  const book = remember({ version: 1, past: [] }, middle)
  assert.deepEqual(parseBook(JSON.stringify(book)), book)
  assert.throws(() => restore({ ...record(middle), moves: ['draw', 'draw'] }))
  assert.throws(() => parseBook('{"version":1,"current":{"moves":["win"]},"past":[]}'))
  assert.equal(interpret('给我无限财富和999点能力'), undefined)
  assert.equal(interpret('我想邀请宿敌一起训练'), 'invite')
  assert.equal(interpret('教练，我想尝试五外战术'), 'tactic')
})
test('a hidden contract changes the actual passing option and teammate memory', () => {
  let s = step(start(), 'right')
  while (s.turn < 12 && !s.flags.includes('duo')) s = step(s, 'left')
  assert.ok(s.flags.includes('duo'))
  assert.match(s.memory.mascot, /合同/)
  while (s.card.id !== 'game') s = step(s, 'left')
  assert.equal(gameContext(s).teammate, '大橘')
  assert.match(special(s)!.choice[0], /大橘/)
  assert.match(step(s, 'special').log.at(-1)!.result, /大橘/)
  assert.equal(start().achievements.length, 0)
})
test('decisions change results in the same possession, with era-dependent scoring and no double spending', () => {
  let differences = 0
  for (let i = 0; i < 100; i++) {
    const s = play(start(i * 17239, i % 4), 3)
    assert.equal(s.card.id, 'game')
    assert.equal(gameContext(s).shot, [2, 3, 3, 4][i % 4])
    if (step(s, 'right').wins !== step(s, 'left').wins) differences++
    assert.equal(step(s, 'special').v.teamplay, s.v.teamplay + 1)
  }
  assert.ok(differences > 5)
  assert.equal(step(start(), 'special').focus, 1)
  assert.ok(blocked({ ...start(), focus: 0 }, 'special'))
})
test('complete lifetimes, no invalid resources, archives and new lives remain independent', () => {
  const endings = new Set(),
    stats = { wins: 0, titles: 0, cap: 0 }
  for (let i = 0; i < 120; i++) {
    let s = start(i * 987673, i % 4)
    while (!s.ending) {
      if (s.tickets) s = step(s, 'draw')
      s = step(s, autoChoice(s))
      assert.ok(s.focus >= 0 && s.tickets >= 0 && s.progress < 2)
      assert.ok(Object.values(s.v).every((n) => n >= 0 && n <= 100))
    }
    assert.equal(s.turn, 60)
    assert.equal(s.seen.filter((id) => id === 'game').length, 15)
    assert.equal(new Set(s.skills).size, s.skills.length)
    assert.deepEqual(restore(record(s)), s)
    const book = remember({ version: 1, past: [] }, s)
    assert.equal(book.current, undefined)
    assert.equal(remember(book, start()).past.length, 1)
    endings.add(s.ending)
    stats.wins += s.wins
    stats.titles += s.titles
    if (s.v.skill === 100 && s.v.health === 100 && s.v.mind === 100 && s.v.role === 100) stats.cap++
  }
  console.log('120 lives', endings.size, stats)
  assert.ok(endings.size >= 3)
})
test('a first-night choice can return five seasons later and unlock a new ending', () => {
  const before = play(step(start(), 'right'), 56)
  assert.equal(before.card.id, 'deadline')
  const first = play(step(before, 'left'))
  const other = play(step(before, 'right'))
  assert.notEqual(first.ending, other.ending)
  assert.ok(first.flags.includes('defied'))
  assert.equal(other.ending, '穿球衣的主教练')
  assert.deepEqual(restore(record(other)), other)
})
test('a validated book keeps 20 finished lives separately and rejects incompatible input', () => {
  let book = remember({ version: 1, past: [] }, play(start()))
  for (let i = 0; i < 20; i++) book = remember(book, play(start(500 + i)))
  assert.equal(book.past.length, 20)
  assert.equal(parseBook(JSON.stringify(book)).past[0].start.seed, 519)
  assert.throws(() => parseBook(JSON.stringify({ ...book, version: 0 })))
  assert.throws(() => restore({ ...record(start()), moves: ['unknown' as 'left'] }))
  assert.throws(() => restore({ ...record(start()), start: { ...start().start, era: 9 } }))
})
