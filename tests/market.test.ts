import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, readCareer, playRound, type Career } from '../src/game/season.ts'
import { nba } from '../src/game/nba.ts'
import { cap, market, payroll } from '../src/game/people.ts'
import {
  value,
  quote,
  offers,
  exchange,
  draftPool,
  draft,
  activate,
  extend,
  asking,
  yearsLeft,
  pickNumber,
  offseason,
} from '../src/game/world.ts'

function career() {
  return createCareer('GM', 22, 52, nba())
}

function validate(c: Career) {
  const all = c.league.flatMap((t) => [...t.players, ...(t.reserves ?? [])]).concat(c.pool)
  assert.equal(new Set(all.map((p) => p.uid)).size, all.length)
  for (const t of c.league) {
    assert.equal(t.players.length, 10)
    assert.equal(new Set(t.players.map((p) => p.number)).size, 10)
    assert.ok(payroll(t) <= cap)
    assert.ok(t.players.every((p) => yearsLeft(p) >= 1))
  }
}

test('GM valuations react to age, potential, contract, coaching system and club need', () => {
  const c = career(),
    t = c.league[0],
    p = { ...t.players[0], age: 22, potential: 'A', salary: 8, years: 2 }
  const reference = value(p, t)
  assert.ok(value({ ...p, age: 33 }, t) < reference)
  assert.ok(value({ ...p, potential: 'C' }, t) < reference)
  assert.ok(value({ ...p, salary: 15 }, t) < reference)
  assert.notEqual(value({ ...p, years: 1 }, t), reference)
  assert.notEqual(value(p, { ...t, strategy: 0 }), reference)
  const shooter = { ...p, three: 95, inside: 55 }
  assert.ok(
    value(shooter, { ...t, plan: { ...t.plan, offense: 1 } }) >
      value(shooter, { ...t, plan: { ...t.plan, offense: 2 } }),
  )
  const poor = { ...t, players: t.players.map((v) => ({ ...v, three: 40 })) }
  const strong = { ...t, players: t.players.map((v) => ({ ...v, inside: 40 })) }
  assert.ok(value(shooter, poor) > value(shooter, strong))
})

test('rejected terms produce actionable counteroffers and the transferred pick cannot be spent twice', () => {
  const c = career()
  const bid = c.league
    .flatMap((t) => t.players.map((_, i) => quote(c, 5, t.id, i)))
    .find((o) => o.counter === 'give')!
  assert.ok(bid.reason)
  assert.throws(() => exchange(c, 5, bid.p.uid))
  const done = exchange(c, 5, bid.p.uid, bid.counter)
  assert.equal(done.picks[c.team], bid.club)
  assert.equal(done.league[bid.club].players[bid.index].uid, c.league[c.team].players[5].uid)
  assert.equal(done.league[c.team].players[5].uid, bid.p.uid)
  assert.throws(() => draft(done, 6))
  assert.throws(() => exchange(done, 5, bid.p.uid))
  assert.equal(c.picks[c.team], c.team)
  assert.equal(offers(done, 0).length, 0)
  validate(done)
})

test('two owned picks survive saving, yield different rookies, and respect the salary cap', () => {
  const c = career()
  const bid = offers(c, 0).find((o) => o.terms === 'take')!
  const done = readCareer(JSON.stringify(exchange(c, 0, bid.p.uid, 'take')))
  assert.equal(done.picks[bid.club], c.team)
  assert.equal(pickNumber(done, bid.club), pickNumber(c, bid.club))
  assert.notEqual(draftPool(done, c.team)[1].uid, draftPool(done, bid.club)[1].uid)
  const first = draft(done, 6, bid.club)
  assert.throws(() => draft(first, 7, bid.club))
  const second = draft(first, 7)
  assert.equal(second.picks.filter((id) => id === -1).length, 2)
  assert.equal(second.league[c.team].players[6].age, 19)
  validate(second)
  const blocked = career()
  blocked.league[c.team].players[0].salary = cap
  assert.throws(() => draft(blocked, 6))
  assert.throws(() => exchange(blocked, 5, bid.p.uid))
})

test('activation and extension are validated, career mode cannot manage, and games close the trade window', () => {
  const c = career(),
    own = c.league[c.team]
  const reserve = own.reserves![0]
  const active = activate(c, 0, reserve.uid)
  assert.equal(active.league[c.team].players[0].uid, reserve.uid)
  assert.ok(active.league[c.team].reserves!.some((p) => p.uid === own.players[0].uid))
  validate(active)
  const slot = own.players.findIndex(
    (p) => yearsLeft(p) === 1 && payroll(own) - p.salary + asking(p) <= cap && p.age < 38,
  )
  const renewed = extend(c, slot)
  assert.equal(renewed.league[c.team].players[slot].years, 3)
  assert.equal(renewed.league[c.team].players[slot].salary, asking(own.players[slot]))
  assert.throws(() => extend(renewed, slot))
  const bid = offers(c, 0)[0]
  for (const restricted of [playRound(c).career, { ...c, hero: 0 }]) {
    assert.throws(() => activate(restricted, 0, reserve.uid))
    assert.throws(() => exchange(restricted, 0, bid.p.uid))
    assert.throws(() => draft(restricted, 1))
  }
  assert.throws(() => extend({ ...c, hero: 0 }, slot))
})

test('CPU front offices initiate trades, signings and draft selections with unique IDs and legal payrolls', () => {
  const c = { ...career(), season: 2, pool: market(2) }
  const before = structuredClone(c)
  const result = offseason(c)
  assert.deepEqual(c, before)
  assert.deepEqual(result, offseason(c))
  assert.ok(result.moves.some((m) => m.includes('送出')))
  assert.ok(result.moves.some((m) => m.includes('签下')))
  assert.ok(result.moves.some((m) => m.includes('选中')))
  assert.ok(result.league.every((t) => t.reserves!.length >= 6))
  validate({ ...c, ...result })
  const athlete = offseason({ ...c, hero: 0 })
  assert.equal(athlete.league[c.team].players[0].uid, c.league[c.team].players[0].uid)
})
