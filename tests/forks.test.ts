import assert from 'node:assert/strict'
import test from 'node:test'
import { birth, step, blocked, autoChoice, type Life, type Action } from '../src/rebirth/engine.ts'
import { restore, record, parseBook, remember } from '../src/rebirth/save.ts'
import { profession, keepsakes, debt, identity, type Relic } from '../src/rebirth/forks.ts'
import { cue } from '../src/rebirth/cues.ts'

const newLife = (i: number, relic: Relic | undefined = undefined) =>
  birth({
    story: 3,
    seed: i * 987673,
    name: '球员',
    era: i % 4,
    system: -1,
    origin: -1,
    ...(relic ? { relic } : {}),
  })
function pick(s: Life): Action {
  if (!blocked(s, 'legacy')) return 'legacy'
  if (!blocked(s, 'signature')) return 'signature'
  if (
    ['leave', 'craft', 'kiosk', 'pact', 'heir', 'graduates'].includes(s.card.id) &&
    !blocked(s, 'left')
  )
    return 'left'
  return autoChoice(s)
}
function at(s: Life, id: string) {
  while (!s.ending && s.card.id !== id) s = step(s, pick(s))
  assert.equal(s.card.id, id)
  return s
}
test('the shop costs a qualifier, supports both returns and resumes the five-season calendar', () => {
  const offer = at(newLife(6, 'ticket'), 'leave')
  const rival = at(step(offer, 'right'), 'game')
  assert.equal(rival.turn, 31)
  const shop = at(step(offer, 'left'), 'kiosk')
  assert.equal(shop.turn, 31)
  assert.match(identity(shop), /奶茶/)
  const training = step(restore(record(shop)), 'left')
  assert.equal(training.card.id, 'back')
  for (const choice of ['left', 'right'] as const) {
    const field = at(step(training, choice), 'game')
    assert.equal(field.turn, 35)
    assert.match(field.card.title, /复出/)
    assert.ok(
      step(field, choice === 'left' ? 'left' : 'special')
        .log.at(-1)
        ?.changes.includes('第六把椅子'),
    )
    const payoff = at(field, 'graduates')
    assert.ok(step(payoff, 'left').flags.includes('freeCamp'))
    assert.ok(step(payoff, 'right').flags.includes('sale'))
  }
})
test('a contract can be refused or enforced, blocks substitute drives and exposes a buyback', () => {
  const pact = at(newLife(11), 'pact')
  const refuse = step(pact, 'right')
  assert.equal(refuse.tickets, pact.tickets + 1 + (refuse.level - pact.level))
  assert.ok(!debt(refuse))
  const match = at(step(pact, 'left'), 'game')
  assert.throws(() => step(match, 'left'))
  assert.throws(() => step(match, 'tactic'))
  const scored = step(match, 'right')
  assert.ok(scored.log.at(-1)?.changes.includes('高点干拔'))
  const invoice = at(scored, 'invoice')
  assert.ok(debt(step(invoice, 'right')))
  assert.ok(!debt(step(invoice, 'left')))
  assert.ok(blocked(invoice, 'legacy'))
  assert.deepEqual(restore(record(scored)), scored)
})
test('one optional relic grants a one-use play without modifying starting attributes', () => {
  const first = step(newLife(3), 'right')
  let end = first
  while (!end.ending) end = step(end, pick(end))
  assert.ok(keepsakes(end).includes('ticket'))
  const saved = parseBook(JSON.stringify({ version: 1, past: [record(end)], nextRelic: 'ticket' }))
  assert.equal(saved.nextRelic, 'ticket')
  assert.equal(remember(saved, newLife(8, saved.nextRelic)).nextRelic, undefined)
  assert.equal(parseBook(JSON.stringify({ ...saved, nextRelic: 'poison' })).nextRelic, undefined)
  for (const relic of ['ring', 'shoes', 'ticket'] as const) {
    const life = newLife(8, relic)
    assert.deepEqual(life.v, newLife(8).v)
    const found = at(life, 'heir')
    let s = step(found, 'left')
    while (blocked(s, 'legacy') && !s.ending) s = step(s, pick(s))
    s = step(s, 'legacy')
    assert.ok(s.flags.includes('spent'))
    assert.ok(blocked(s, 'legacy'))
    assert.deepEqual(restore(record(s)), s)
  }
  assert.throws(() =>
    restore({ start: { ...newLife(0).start, relic: 'keys' as Relic }, moves: [] }),
  )
  assert.throws(() => restore({ start: { ...newLife(0, 'ticket').start, story: 2 }, moves: [] }))
})
test('600 mixed fates: no dangling arcs, three career actions, trophies protect stats and old saves replay', () => {
  const roles = new Set(),
    ends = new Set()
  let wins = 0,
    cups = 0,
    shops = 0,
    deals = 0,
    heirs = 0,
    games = 0
  for (let i = 0; i < 600; i++) {
    let s = newLife(i, (['shoes', 'ring', 'ticket', undefined] as const)[i % 4])
    while (!s.ending) {
      const act = pick(s),
        n = step(s, act)
      if (s.card.id === 'game') games++
      if (s.card.id === 'kiosk') shops++
      if (s.card.id === 'pact') deals++
      if (s.card.id === 'heir') heirs++
      if (act === 'signature') {
        roles.add(profession(s))
        assert.ok(n.flags.includes('used' + Math.floor(s.turn / 12)))
        assert.ok(n.log.at(-1)?.changes.some((x) => x.includes('专属行动')))
      }
      if (n.titles > s.titles) {
        assert.equal(cue(n), 'crown')
        for (const key of ['mind', 'fame', 'role'] as const) assert.ok(n.v[key] >= s.v[key])
      }
      s = n
    }
    ends.add(s.ending)
    wins += s.wins
    cups += s.titles
    assert.equal(s.story?.pending.length, 0)
    assert.ok(!s.story?.suspended)
    assert.equal(s.seen.includes('kiosk'), s.seen.includes('graduates'))
    assert.equal(s.seen.includes('heir'), !!s.start.relic)
    assert.ok(s.seen.includes('archive') && s.seen.includes('returnLeg'))
    if (i % 15 === 0) assert.deepEqual(restore(record(s)), s)
  }
  console.log('600 Vol.03 lives', { games, wins, cups, shops, deals, heirs, endings: ends.size })
  assert.equal(roles.size, 3)
  assert.equal(games, 9000 - shops)
  assert.ok(deals > 0 && deals < 30)
})
