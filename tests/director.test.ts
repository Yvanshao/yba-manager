import test from 'node:test'
import assert from 'node:assert/strict'
import {
  birth,
  step,
  autoChoice,
  blocked,
  gameContext,
  special,
  major,
  type Life,
  type Action,
} from '../src/rebirth/engine.ts'
import { threads, world, transition } from '../src/rebirth/director.ts'
import { record, restore, parseBook } from '../src/rebirth/save.ts'

const start = (seed = 33) =>
  birth({ seed, story: 2, era: seed % 4, system: -1, origin: -1, name: '初夏' })
function until(s: Life, id: string, action: (s: Life) => Action = autoChoice) {
  while (!s.ending && s.card.id !== id) s = step(s, action(s))
  assert.equal(s.card.id, id)
  return s
}

test('Alpha 1 move log still resolves to the pre-iteration result, alongside a new life', () => {
  const legacy = restore({
    start: { name: 'P', seed: 33, era: 2, system: 1, origin: 1 },
    moves: ['right', ...Array(59).fill('left')],
  })
  assert.deepEqual(
    [legacy.wins, legacy.titles, legacy.ending, legacy.v.skill, legacy.v.role, legacy.v.health],
    [5, 1, '人猫双核传奇', 84, 8, 63],
  )
  const mixed = { version: 1, past: [record(legacy)], current: record(step(start(), 'right')) }
  assert.deepEqual(parseBook(JSON.stringify(mixed)), mixed)
  assert.throws(() =>
    parseBook(
      JSON.stringify({ ...mixed, current: { start: { ...start().start, story: 3 }, moves: [] } }),
    ),
  )
})
test('a kept promise affects negotiation; foreign teammates and cats cannot take credit for each other', () => {
  const seat = step(start(), 'right')
  assert.equal(seat.card.id, 'seat')
  assert.ok(major(seat))
  assert.ok(blocked(seat, 'rest'))
  const first = step(step(seat, 'left'), 'left')
  const run = (pass: boolean) =>
    until(first, 'offer', (s) => (s.card.id === 'game' && pass ? 'special' : 'left'))
  const kept = run(true),
    broken = run(false)
  assert.equal(first.story?.bond, 'promise')
  assert.ok(threads(first).length >= 2)
  assert.match(kept.card.text, /兑现/)
  assert.match(broken.card.text, /一次也没/)
  assert.ok(kept.flags.includes('duo'))
  assert.ok(!kept.flags.includes('catWin'))
  assert.match(kept.log.at(-1)!.reaction!, /萨米尔/)
  assert.equal(step(kept, 'left').v.role, kept.v.role - 5)
  assert.equal(step(broken, 'left').v.role, Math.max(0, broken.v.role - 12))
  assert.match(until(step(kept, 'right'), 'rematch').card.text, /找到/)
  assert.match(until(step(kept, 'left'), 'rematch').card.text, /第一次/)
  const betrayal = until(step(seat, 'right'), 'offer')
  assert.match(until(step(betrayal, 'right'), 'rematch').card.text, /卖过/)
  assert.ok(!betrayal.flags.includes('fed'))
  assert.deepEqual(restore(record(kept)), kept)
})
test('four original casts enter real possessions and the correct pass target is available', () => {
  const cast = new Set()
  for (let i = 0; i < 4; i++) {
    const s = until(step(step(start(i), 'left'), 'left'), 'game')
    const { mate, foe } = world(s)
    cast.add(mate)
    cast.add(foe)
    assert.equal(gameContext(s).teammate, mate)
    assert.ok(special(s)!.choice[0].includes(mate))
    assert.ok(step(s, 'special').log.at(-1)?.changes.includes('车窗暗号'))
  }
  assert.equal(cast.size, 8)
})
test('a tactical promise is tested on court; the coach recalls improvisation, success and failure', () => {
  const outcomes = new Set()
  let changed = 0
  for (let i = 0; i < 120; i++) {
    const board = until(step(step(step(start(i * 987673), 'right'), 'left'), 'right'), 'board')
    const tryPlan = (a: Action) => until(step(board, a), 'game')
    const actual = step(tryPlan('left'), 'left'),
      other = step(tryPlan('right'), 'left')
    if (actual.wins !== other.wins) changed++
    assert.equal(actual.story?.proof?.used, true)
    assert.equal(other.story?.proof?.used, false)
    const lesson = until(actual, 'lesson')
    outcomes.add(lesson.story!.proof!.won)
    assert.match(lesson.card.text, lesson.story!.proof!.won ? /赢了球/ : /却输了/)
    assert.match(until(other, 'lesson').card.text, /改了主意/)
    assert.ok(step(lesson, 'left').flags.includes('lecture'))
    assert.ok(step(lesson, 'right').flags.includes('private'))
  }
  assert.equal(outcomes.size, 2)
  assert.ok(changed > 0)
})
test('a rare override survives reload, retains the next game, then resumes the suspended scene exactly once', () => {
  const flash = until(start(98), 'interrupt')
  const held = flash.story!.suspended!
  assert.ok(held)
  for (const choice of ['left', 'right'] as const) {
    let s = restore(record(step(flash, choice)))
    assert.equal(s.card.id, 'game')
    s = step(s, 'special')
    assert.ok(s.log.at(-1)?.changes.includes(choice === 'left' ? '分球被预读' : '计时器失灵'))
    assert.deepEqual(s.card, held)
    assert.match(transition(s), /被打断/)
    s = until(s, 'verdict')
    assert.match(s.card.text, choice === 'left' ? /共享/ : /碎玻璃/)
    assert.equal(s.seen.filter((v) => v === held.id).length, 1)
    assert.equal(s.seen.filter((v) => v === 'interrupt').length, 1)
    assert.deepEqual(restore(record(s)), s)
  }
})
test('480 lives across four eras resolve every queued arc without overwriting a reserved game', () => {
  let wins = 0,
    titles = 0,
    rare = 0,
    dance = 0
  const endings = new Set<string>()
  for (let i = 0; i < 480; i++) {
    let s = start(i * 987673)
    while (!s.ending) {
      if (s.tickets) s = step(s, 'draw')
      let a = autoChoice(s)
      if (i % 3 === 1 && s.turn === 0) a = 'right'
      if (i % 3 === 2 && !blocked(s, 'right')) a = 'right'
      assert.equal(s.card.id === 'game', s.turn % 4 === 3)
      if (s.turn === 56 && s.flags.includes('ticket')) assert.equal(s.card.id, 'deadline')
      if (s.card.id === 'bath') assert.ok(s.story?.lastWin)
      if (s.card.id === 'presscat') assert.ok(s.flags.includes('catWin'))
      s = step(s, a)
    }
    assert.equal(s.story?.pending.length, 0)
    assert.ok(!s.story?.suspended)
    assert.equal(s.turn, 60)
    assert.equal(s.seen.includes('verdict'), s.seen.includes('interrupt'))
    if (s.seen.includes('interrupt')) rare++
    if (s.seen.includes('echo')) {
      assert.ok(s.v.party >= 5)
      assert.ok(s.flags.includes('bench') || s.flags.includes('mop'))
      dance++
    }
    if (i % 12 === 0) assert.deepEqual(restore(record(s)), s)
    wins += s.wins
    titles += s.titles
    endings.add(s.ending)
  }
  console.log('480 story lives', { wins, titles, rare, dance, endings: endings.size })
  assert.ok(rare > 0 && rare < 48 && dance > 0)
})
