import test from 'node:test'
import assert from 'node:assert/strict'
import {
  classify,
  analyze,
  defaultBio,
  makePlayer,
  validPoints,
  comparisons,
} from '../src/game/scout.ts'
import {
  newLife,
  agents,
  agentFor,
  validateLife,
  contract,
  switchAgent,
  invitations,
  inviteLimit,
  tryout,
} from '../src/game/agency.ts'
import { respond, offSeason } from '../src/game/life.ts'
import { createCareer, readCareer, playRound, nextSeason, nextPairs } from '../src/game/season.ts'
import { cap, payroll } from '../src/game/people.ts'
import { nba } from '../src/game/nba.ts'
import { positions, skills, teams } from '../src/game/league.ts'

test('scouting weights positive and negative statements; malformed model results fall back to fixed budgets', () => {
  const v = classify('喜欢持球突破，三分不太稳定')
  assert.ok(v[0] > 0 && v[1] < 0)
  const baseline = analyze(defaultBio)
  for (const model of [
    () => {
      throw Error('unavailable')
    },
    () => [10, 2, 3, 4, 5],
    () => [1, 2, 3, 4, NaN],
    () => Array(5),
    () => null,
  ]) {
    const result = analyze(defaultBio, model)
    assert.equal(result.fallback, true)
    assert.deepEqual(result.points, baseline.points)
  }
  for (let position = 0; position < positions.length; position++)
    for (let style = 0; style < skills.length; style++) {
      const b = {
        ...defaultBio,
        position,
        style,
        height: 230,
        span: 250,
        drive: 10,
        shot: 1,
        text: '控场传球',
      }
      const { points } = analyze(b)
      assert.ok(validPoints(points))
      const p = makePlayer(b, points)
      assert.equal(p[skills[p.signature!]], Math.max(...points))
      assert.equal(comparisons(p).length, 3)
    }
  assert.throws(() => makePlayer(defaultBio, [80, 80, 80, 80, 80]))
  assert.throws(() => makePlayer({ ...defaultBio, speed: 99 }, baseline.points))
})

test('agents source different offers and tryout choices alter contracts without exceeding payroll', () => {
  const league = nba()
  for (let position = 0; position < 5; position++) {
    const b = { ...defaultBio, position }
    const p = makePlayer(b, [65, 65, 90, 70, 75])
    const life = newLife(0)
    const bids = invitations(p, league, life, 733)
    assert.ok(bids.length >= inviteLimit(life))
    assert.notDeepEqual(bids, invitations(p, league, newLife(2, 3), 733))
    for (const o of bids) {
      const playmaking = tryout(p, o, life, 733, 1)
      const finishing = tryout(p, o, life, 733, 0)
      assert.ok(playmaking.grade > finishing.grade && playmaking.pay >= finishing.pay)
      assert.ok(playmaking.pay <= o.space && playmaking.pay >= 3)
      assert.deepEqual(playmaking, tryout(p, o, life, 733, 1))
      assert.equal(league[o.club].players[o.id].pos, p.pos)
      assert.throws(() => tryout(p, o, life, 733, 3))
    }
  }
})

test('pending story, early agency change and multi-season transfer persist across saves', () => {
  let c = createCareer('Rookie', 0, 600, teams, 5)
  assert.throws(() => switchAgent(c, 5))
  c = playRound(c).career
  assert.equal(c.life!.story, 1)
  const oldSync = c.life!.sync
  c = respond(readCareer(JSON.stringify(c)), true)
  assert.ok(c.trained && c.life!.sync > oldSync)
  assert.throws(() => respond(c, true))
  c = switchAgent(c, 2)
  assert.throws(() => switchAgent(c, 1))
  assert.throws(() => contract(c, 1, false))
  while (nextPairs(c).length) c = playRound(c).career
  c = nextSeason(c)
  assert.equal(c.life!.term, 0)
  assert.throws(() => playRound(c))
  c = switchAgent(c, 0)
  const before = c.league[c.team].players[c.hero]
  const next = invitations(before, c.league, c.life!, c.seed, c.team)[0]
  c = contract(c, next.club, true)
  assert.equal(c.life!.years, 3)
  assert.equal(c.league[c.team].players[c.hero].uid, before.uid)
  assert.ok(c.league.every((t) => payroll(t) <= cap))
  assert.throws(() => contract(c, c.team, false))
  const saved = readCareer(JSON.stringify(c))
  assert.equal(saved.life!.years, 3)
  assert.doesNotThrow(() => playRound(saved))
  assert.equal(offSeason(saved.life!, before, false).years, 2)
  assert.ok(agentFor({ ...newLife(), experience: 35 }).network > agents[0].network)
  assert.equal(validateLife({ ...newLife(), agent: 999 }), false)
  assert.equal(validateLife({ ...newLife(), record: [{} as string] }), false)
})
