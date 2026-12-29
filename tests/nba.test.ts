import test from 'node:test'
import assert from 'node:assert/strict'
import { nba, fact, editions } from '../src/game/nba.ts'
import { positions } from '../src/game/league.ts'
import { cap, payroll } from '../src/game/people.ts'
import {
  createCareer,
  advanceRegular,
  encodeCareer,
  finals,
  matchInput,
  nextPairs,
  nextSeason,
  playRound,
  readCareer,
  seasonLength,
  sign,
  standings,
} from '../src/game/season.ts'
import { simulate } from '../src/game/match.ts'
import { world } from '../src/game/world.ts'
import { leagueTemplate, parseLeague } from '../src/game/editor.ts'

test('roster editions keep team affiliation separate from past stats, names localized in both', () => {
  for (const old of [true, false]) {
    const league = nba(old)
    assert.equal(league.length, 30)
    assert.ok(league.every((t) => t.edition === editions[Number(old)].edition))
    assert.equal(JSON.parse(leagueTemplate(league)).attribution.edition, league[0].edition)
    assert.equal(new Set(league.map((t) => t.division)).size, 6)
    for (const region of ['东区', '西区'])
      assert.equal(league.filter((t) => t.conference === region).length, 15)
    const all = league.flatMap((t) => t.players.concat(t.reserves!))
    assert.equal(all.length, old ? 533 : 525)
    assert.equal(all.filter((p) => fact(p)?.stats).length, old ? 523 : 445)
    assert.equal(new Set(all.map((p) => p.name)).size, all.length)
    for (const p of all) {
      assert.ok(/\p{Script=Han}/u.test(p.name))
      assert.match(fact(p)!.source, /^https:\/\/en\.wikipedia\.org\/wiki\//)
      assert.ok(Number.isInteger(p.overall) && p.overall >= 35 && p.overall <= 99)
    }
    assert.ok(all.find((p) => p.name === 'CJ麦科勒姆'))
    const james = league[old ? 22 : 3].players.find((p) => p.name === '勒布朗·詹姆斯')!
    assert.equal(fact(james)?.statTeam, 'LAL')
    assert.equal(fact(james)?.stats?.PPG, old ? 24.4 : 20.9)
    for (const t of league) {
      assert.ok(payroll(t) <= cap)
      assert.deepEqual(
        t.players.map((p) => p.pos),
        [...positions, ...positions],
      )
    }
    assert.equal(parseLeague(leagueTemplate(league)).length, 30)
  }
  assert.equal(editions.length, 2)
})
test('ten seasons of NBA saves, seeded replays, standings, cap, two conference playoff brackets', () => {
  let c = createCareer('Test', 22, 88317, nba())
  let games = 0,
    home = 0,
    pts = 0,
    largest = 0
  const winners = new Set<number>()
  for (let i = 0; i < 10; i++) {
    while (nextPairs(c).length) c = playRound(c).career
    const snapshot = encodeCareer(c)
    largest = Math.max(largest, snapshot.length)
    c = readCareer(snapshot)
    assert.equal(seasonLength(c), 58)
    const table = standings(c)
    const entrants = c.rounds[58].flatMap((g) => g.clubs)
    for (const region of ['东区', '西区']) {
      const expected = table.filter((r) => c.league[r.id].conference === region).slice(0, 8)
      assert.ok(expected.every((r) => entrants.includes(r.id)))
    }
    assert.equal(entrants.length, 16)
    assert.ok(c.rounds[61][0].clubs[0] < 15 !== c.rounds[61][0].clubs[1] < 15)
    assert.ok(finals(c).champion >= 0)
    winners.add(finals(c).champion)
    for (const round of c.rounds) {
      for (const g of round) {
        games++
        pts += g.score[0] + g.score[1]
        home += Number(g.score[0] > g.score[1])
        if (g.clubs.includes(c.team) || round.length === 1)
          assert.deepEqual(simulate(matchInput(c, g)).score, g.score)
      }
    }
    const all = c.league.flatMap((t) => t.players.concat(t.reserves ?? [])).concat(c.pool)
    assert.equal(new Set(all.map((p) => p.uid)).size, all.length)
    assert.ok(c.league.every((t) => payroll(t) <= cap && Number.isFinite(t.overall)))
    c = nextSeason(c)
  }
  assert.ok(largest < 800000)
  assert.equal(c.history.length, 10)
  assert.ok(home / games > 0.4 && home / games < 0.65 && winners.size > 1)
  console.log({ games, homeWins: home, ppg: pts / games / 2, champions: winners.size, largest })
})
test('previous player save retains bracket and replay, bad dictionary and instant re-sign rejected', () => {
  const first = playRound(createCareer('M', 0, 333, world(16)))
  const old = {
    ...first.career,
    version: 2,
    hero: 0,
    field: undefined,
    life: undefined,
    picks: undefined,
  }
  const updated = readCareer(JSON.stringify(old))
  assert.ok(updated.life)
  assert.equal(updated.field, 4)
  assert.deepEqual(simulate(matchInput(updated, updated.rounds[0][0])).score, first.match.score)
  const x = JSON.parse(encodeCareer(updated))
  x.dictionary = []
  assert.throws(() => readCareer(JSON.stringify(x)))
  const c = createCareer('M', 22, 19, nba()),
    p = c.league[c.team].players[0]
  const swapped = sign(c, 0, c.pool[0].uid)
  assert.throws(() => sign(swapped, 0, p.uid))
})
test('original options still complete and survive compact saves', () => {
  for (const size of [8, 16, 30]) {
    let c = createCareer('M', 0, 77, world(size))
    while (nextPairs(c).length) c = playRound(c).career
    assert.ok(finals(readCareer(encodeCareer(c))).champion >= 0)
  }
})

test('fast-forward saves all 870 games and leaves the 16-team first round unplayed', () => {
  const end = advanceRegular(createCareer('GM', 22, 917, nba()))
  const restored = readCareer(encodeCareer(end))
  assert.equal(restored.rounds.length, 58)
  assert.equal(restored.rounds.flat().length, 870)
  assert.deepEqual(restored.totals, end.totals)
  const bracket = nextPairs(restored)
  assert.deepEqual(bracket, nextPairs(end))
  for (const conf of ['东区', '西区']) {
    const seeds = standings(restored)
      .filter((row) => restored.league[row.id].conference === conf)
      .map((row) => row.id)
    assert.deepEqual(
      bracket.filter(([a]) => restored.league[a].conference === conf),
      seeds.slice(0, 4).map((id, i) => [id, seeds[7 - i]]),
    )
  }
  assert.equal(playRound(restored).career.rounds.length, 59)
})
