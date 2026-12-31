import test from 'node:test'
import assert from 'node:assert/strict'
import {
  autoChoice,
  birth,
  step,
  blocked,
  interpret,
  gameContext,
  type Action,
  type Life,
} from '../src/rebirth/engine.ts'
import { restore, record } from '../src/rebirth/save.ts'
import { route } from '../src/rebirth/routes.ts'
import { roll } from '../src/rebirth/draw.ts'
function life(seed: number, era = 2, origin = 0) {
  return birth({
    story: 3,
    edition: 6,
    seed,
    era,
    origin,
    system: 0,
    ...(era < 3 ? { nba: era === 2 ? 15 : 0 } : {}),
    name: '林川',
  })
}
function find(id: string) {
  for (let i = 0; i < 1000; i++) {
    const s = life(i)
    if (s.card.id === id) return s
  }
  throw Error(id)
}
function to(s: Life, test: (s: Life) => boolean) {
  while (!s.ending && !test(s)) s = step(s, autoChoice(s))
  assert.ok(test(s))
  return s
}
test('fresh seeds and identities vary before any previous life exists', () => {
  const starts = new Set(),
    second = new Set()
  let tickets = 0,
    changed = 0
  for (let i = 0; i < 512; i++) {
    const s = life(i)
    starts.add(s.card.id)
    second.add(step(s, 'left').card.id)
    if (s.card.id === 'start') tickets++
    if (life(i, 2, 3).card.id !== s.card.id) changed++
    if (s.card.id === 'start') assert.notEqual(route({ ...s.start, previous: ['start'] }), 'ticket')
  }
  assert.ok(starts.size >= 12 && second.size >= 14 && tickets > 0 && tickets < 32 && changed > 120)
})
test('investigate, bargain and wait are actual alternate histories with separate costs and delayed flags', () => {
  const s = find('askunion')
  const actions = ['调查', '谈判', '观望'].map((k) => interpret(k)!)
  const [study, paid, idle] = actions.map((a) => step(s, a))
  assert.equal(study.v.study, s.v.study + 1)
  assert.equal(paid.v.cash, s.v.cash - 5)
  assert.equal(idle.v.role, s.v.role - 2)
  assert.equal(s.plot!.active.length, 0)
  assert.equal(study.plot!.active.length, 1)
  const evaluation = to(study, (s) => s.card.id === 'endunion')
  assert.ok(
    evaluation.card.text.includes(evaluation.log.find((l) => l.finish)!.finish!.score.join('∶')),
  )
  const take = step(evaluation, 'left'),
    decline = step(evaluation, 'right')
  assert.ok(take.flags.includes('owner') && !decline.flags.includes('owner'))
  assert.deepEqual(restore(record(take)), take)
  assert.ok(blocked(s, 'resist'))
  assert.ok(step(find('asksystem'), 'resist').flags.includes('quit'))
})
test('a rookie report matures into an actual teammate or an opponent', () => {
  const report = to(step(find('askrookie'), 'inspect'), (s) => s.card.id === 'endrookie')
  const offer = to(step(report, 'left'), (s) => s.card.id === 'recruit')
  const check = (a: Action) => to(step(offer, a), (s) => s.turn % 12 === 7 && s.card.id === 'game')
  assert.equal(gameContext(check('left')).teammate, '尼古拉·约基奇')
  const rival = step(check('right'), 'special')
  assert.ok(rival.log.at(-1)!.changes.some((x) => x.includes('熟悉传球路线')))
  assert.deepEqual(restore(record(rival)), rival)
})
test('new story links are replayable and solve before the final whistle, even across a shop detour', () => {
  let count = 0
  for (let i = 0; i < 480; i++) {
    let s = life(Math.imul(i + 9, 984717) >>> 0, i % 4, (i >> 2) % 4)
    while (!s.ending) {
      const candidates: Action[] = [
        'left',
        'right',
        'special',
        'inspect',
        'wait',
        'bargain',
        'resist',
        'contact',
      ]
      const options = candidates.filter((a) => !blocked(s, a))
      const pick = options[Math.floor(roll(i, s.turn, 6) * options.length)]
      const a = s.card.id === 'leave' && !blocked(s, 'left') ? 'left' : pick
      s = step(s, a)
      if (s.turn === 26 && i % 12 === 0) assert.deepEqual(restore(record(s)), s)
    }
    if (s.seen.includes('kiosk')) count++
    assert.deepEqual(s.plot!.active, [])
    assert.notEqual(s.plot!.prospect, 'pending')
    assert.equal(s.story!.pending.length, 0)
    assert.ok(!s.story!.suspended)
    assert.ok(s.v.cash >= 0 && s.focus >= 0)
    if (s.era === 3) assert.ok(!s.log.some((l) => l.finish?.matchup))
  }
  assert.ok(count > 0)
})
test('invalid revisions cannot rewrite a legacy save', () => {
  const s = record(life(4))
  assert.throws(() => restore({ ...s, start: { ...s.start, edition: 8 as 6 } }))
  assert.ok(restore({ ...s, start: { ...s.start, edition: 7 } }).tour)
  assert.throws(() => restore({ ...s, start: { ...s.start, story: 2 } }))
  assert.equal(restore({ ...s, start: { ...s.start, edition: undefined } }).card.id, 'start')
})
