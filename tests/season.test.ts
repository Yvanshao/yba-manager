import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createCareer,
  regular,
  fixtures,
  standings,
  playRound,
  readCareer,
  finals,
  nextPairs,
  winner,
} from '../src/game/season.ts'
import { simulate } from '../src/game/match.ts'
import { teams, swap } from '../src/game/league.ts'

test('8 clubs and 80 unique players, no exact potential exported', () => {
  const pool = teams.flatMap((t) => t.players)
  assert.equal(teams.length, 8)
  assert.equal(new Set(pool.map((p) => p.name)).size, 80)
  assert.ok(pool.every((p) => typeof p.potential === 'string' && !('ceiling' in p)))
})
test('balanced home and away fixtures', () => {
  assert.equal(fixtures.length, 14)
  for (const r of fixtures) assert.equal(new Set(r.flat()).size, 8)
  assert.equal(new Set(fixtures.flat().map((p) => p.join('-'))).size, 56)
})
test('seeded replay and tactical inputs affect play', () => {
  const c = createCareer('A', 0, 53)
  const { match, result } = playRound(c)
  assert.deepEqual(match, simulate(result))
  for (const key of ['tempo', 'offense', 'defense'] as const) {
    const plan = { ...c.plan, [key]: (c.plan[key] + 1) % 3 }
    assert.notDeepEqual(playRound({ ...c, plan }).match.events, match.events)
  }
  const plan = swap(c.plan, 0, 5)
  assert.equal(playRound({ ...c, plan }).match.events[0].units[0][0], 5)
  assert.equal(c.plan.lineup[0], 0)
})
test('score, minutes, rebounds, assists and clock reconcile, including overtime', () => {
  let ot = false
  for (let seed = 0; seed < 100; seed++) {
    const {
      match: { events, score, box, periods },
    } = playRound(createCareer('B', 0, seed))
    assert.notEqual(score[0], score[1])
    if (periods.length > 4) ot = true
    const running = [0, 0]
    for (const e of events) {
      if (e.action === 'score') running[e.side] += e.value
      assert.deepEqual(e.score, running)
      assert.ok(e.units.every((unit) => new Set(unit).size === 5))
      assert.ok(e.units[e.side].includes(e.shooter))
      assert.ok(e.units[1 - e.side].includes(e.guard))
      assert.ok(e.clock >= 0)
    }
    assert.equal(events.at(-1)?.clock, 0)
    assert.deepEqual(running, score)
    for (const s of [0, 1]) {
      assert.equal(
        box[s].reduce((n, p) => n + p.pts, 0),
        score[s],
      )
      assert.equal(
        periods.reduce((n, p) => n + p[s], 0),
        score[s],
      )
      assert.equal(
        box[s].reduce((n, p) => n + p.seconds, 0),
        5 * (2400 + 180 * (periods.length - 4)),
      )
      assert.ok(box[s].every((p) => p.pts === p.fg * 2 + p.tpm && p.fg <= p.fga && p.seconds > 0))
      assert.equal(
        box[s].reduce((n, p) => n + p.ast, 0),
        events.filter((e) => e.side === s && e.action === 'score' && e.passer !== -1).length,
      )
    }
    assert.equal(
      box.flat().reduce((n, p) => n + p.reb, 0),
      box.flat().reduce((n, p) => n + p.fga - p.fg, 0),
    )
  }
  assert.ok(ot)
})
test('full seasons survive save/load and end at two finals wins', () => {
  const lengths = new Set()
  for (let i = 0; i < 24; i++) {
    let c = createCareer('C', i % 8, 255 * i)
    while (nextPairs(c).length) {
      if (c.rounds.length === regular) {
        const ranks = standings(c)
        assert.ok(ranks.every((r) => r.w + r.l === 14))
        assert.equal(
          ranks.reduce((n, r) => n + r.w, 0),
          56,
        )
        assert.deepEqual(nextPairs(c), [
          [ranks[0].id, ranks[3].id],
          [ranks[1].id, ranks[2].id],
        ])
      }
      c = readCareer(JSON.stringify(playRound(c).career))
    }
    lengths.add(c.rounds.length)
    assert.equal(finals(c).champion, winner(c.rounds.at(-1)![0]))
    assert.equal(Math.max(...finals(c).wins), 2)
    assert.throws(() => playRound(c))
  }
  assert.deepEqual(lengths, new Set([17, 18]))
})
test('bad save, illegal roster and post-season extra rounds rejected', () => {
  const c = createCareer('D', 0, 10)
  assert.throws(() => readCareer('{}'))
  assert.throws(() => readCareer(JSON.stringify({ ...c, rounds: [[]] })))
  c.plan.lineup[0] = 1
  assert.throws(() => readCareer(JSON.stringify(c)))
})
