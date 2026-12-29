import { skills as skillKeys } from '../src/game/league.ts'
import { trainingLimit } from '../src/game/life.ts'
import { contract } from '../src/game/agency.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { teams, swap, skills } from '../src/game/league.ts'
import { leagueTemplate, parseLeague, expansion } from '../src/game/editor.ts'
import {
  assess,
  firstStaff,
  coach,
  chemistry,
  boost,
  market,
  prospect,
  agePlayer,
  cap,
  payroll,
} from '../src/game/people.ts'
import {
  createCareer,
  readCareer,
  finals,
  playRound,
  nextPairs,
  nextSeason,
  emergency,
  hire,
  sign,
  train,
  standings,
  schedule,
  matchInput,
  type Career,
} from '../src/game/season.ts'
import { simulate } from '../src/game/match.ts'

function season(c: Career) {
  while (nextPairs(c).length) c = playRound(c).career
  return c
}
const brand = { city: '星城', name: '极光', kit: 1, badge: 4, color: '#afffee', shade: '#11aacc' }
test('4–31 clubs, every ordered fixture exactly once, at most one game a round', () => {
  for (let n = 4; n <= 31; n++) {
    const rows = schedule(n)
    assert.equal(rows.length, 2 * (n - 1 + (n % 2)))
    for (const r of rows) assert.equal(new Set(r.flat()).size, n - (n % 2))
    assert.equal(new Set(rows.flat().map((pair) => pair.join('/'))).size, n * (n - 1))
  }
})
test('import, validation, nine-team expansion, salary cap and bye handling', () => {
  const text = leagueTemplate()
  const json = JSON.parse(text)
  json.teams[0].players[0].name = 'Demo'
  assert.equal(parseLeague(JSON.stringify(json))[0].players[0].name, 'Demo')
  json.teams[0].players[0].three = 140
  assert.throws(() => parseLeague(JSON.stringify(json)))
  const draft = [5, 16, 27, 38, 49]
  const clubs = expansion(teams, brand, draft, [5, 6, 7, 8, 9])
  assert.equal(clubs.length, 9)
  assert.equal(new Set(clubs.flatMap((t) => t.players.map((p) => p.uid))).size, 90)
  assert.equal(teams[0].players[5].uid, 'y0-5')
  assert.ok(payroll(clubs[8]) <= cap)
  assert.throws(() => expansion(teams, brand, draft, [10, 11, 12, 13, 14]))
  const c = createCareer('M', 8, 40, clubs)
  assert.equal(c.pool.length, 10)
  const done = readCareer(JSON.stringify(season(c)))
  assert.ok(standings(done).every((r) => r.w + r.l === 16))
  assert.ok(finals(done).champion >= 0)
})
test('contracts, acclimation, coaching style and home mascot bounds', () => {
  const c = createCareer('M', 0, 5)
  const team = c.league[0]
  const staff = firstStaff(0)
  const base = structuredClone(team.players)
  const a = chemistry(staff, c.plan, base)
  const head = coach(0, 2)
  const hired = hire(c, head)
  assert.notDeepEqual(chemistry(hired.staff, c.plan, base), a)
  assert.notEqual(chemistry(staff, { ...c.plan, offense: 1 }, base).attack, a.attack)
  assert.equal(playRound(hired).career.staff[0].familiar, 1)
  assert.deepEqual(hired.league[0].players, base)
  for (const m of [0, 1, 2, 3, 4]) {
    const real = boost(staff, c.plan, base, m, true, false)
    assert.deepEqual(usual(m, false), real)
    const extra = usual(m, true)
    assert.ok(
      Math.abs(extra.attack - real.attack) <= 0.00601 &&
        Math.abs(extra.defense - real.defense) <= 0.00601 &&
        extra.reb <= 1,
    )
  }
  function usual(m: number, home: boolean) {
    return boost(staff, c.plan, base, m, home, true)
  }
  const year2 = nextSeason(season(hired))
  assert.equal(year2.staff[0].years, 1)
  assert.equal(nextSeason(season(year2)).staff[0].familiar, 0)
})
test('registered emergency coach really plays for a limited stint and cannot appear twice', () => {
  const hired = hire(createCareer('M', 0, 0), coach(0, 2))
  const eligible = structuredClone(hired)
  eligible.staff[0].registered = true
  let count = 0
  for (let i = 0; i < 50000; i++) {
    const seed = Math.imul(i, 2654435761) >>> 0
    if (emergency(eligible, seed)) {
      count++
      eligible.seed = seed
    }
  }
  assert.ok(count > 120 && count < 400)
  const seed = eligible.seed
  assert.equal(emergency(hired, seed), undefined)
  assert.ok(emergency({ ...hired, fantasy: true }, seed))
  assert.equal(emergency({ ...eligible, plan: { ...eligible.plan, tempo: 0 } }, seed), undefined)
  const { result, match, career } = playRound(eligible)
  assert.ok(match.events.some((e) => e.sub && e.units[0].includes(10)))
  assert.ok(match.box[0][10].seconds > 0 && match.box[0][10].seconds <= 90)
  assert.ok(career.cameoUsed)
  assert.equal(emergency(career, seed), undefined)
  assert.deepEqual(simulate(result), match)
  assert.deepEqual(simulate(matchInput(career, readCareer(JSON.stringify(career)).rounds[0][0])), match)
})
test('live decisions preserve the past, alter subsequent lineups, survive training and signing', () => {
  const c = createCareer('M', 0, 55)
  const old = playRound(c)
  const plan = swap({ ...c.plan, offense: 2 }, 0, 5)
  const live = playRound(c, [{ at: 5, side: 0, manual: true, plan }])
  assert.deepEqual(old.match.events.slice(0, 5), live.match.events.slice(0, 5))
  assert.equal(live.match.events[5].units[0][0], 5)
  assert.notDeepEqual(old.match.events, live.match.events)
  const trained = train(live.career, 0, 0)
  assert.ok(trained.league[0].players[0].inside > c.league[0].players[0].inside)
  assert.throws(() => train(trained, 0, 1))
  const signed = sign(trained, 0, market(1)[0].uid)
  assert.notEqual(signed.league[0].players[0].uid, c.league[0].players[0].uid)
  assert.deepEqual(simulate(matchInput(signed, signed.rounds[0][0])), live.match)
})
test('rookie earns a role, personal choices use actual on-court player, new season retains history', () => {
  const league = structuredClone(teams)
  league[0].players[5] = prospect('Rookie', 0, 0, 195, 92, 0, 1)
  let c = createCareer('Rookie', 0, 335, league, 5)
  assert.throws(() => sign(c, 0, c.pool[0].uid))
  assert.throws(() => train(c, 1, 1))
  for (const choice of ['drive', 'shoot', 'dish'] as const) {
    const game = playRound(c, [{ side: 0, at: 1, actor: 5, choice }])
    const e = game.match.events.find((e) => e.call)
    assert.equal(e?.call, choice)
    assert.equal(choice === 'dish' ? e?.passer : e?.shooter, 5)
  }
  while (nextPairs(c).length) {
    const p = c.league[0].players[5]
    if (p.three >= trainingLimit(c, 5, 1)) assert.throws(() => train(c, 5, 1))
    c = playRound(
      train(c, 5, [1, 0, 2, 3, 4].find((i) => p[skillKeys[i]] < trainingLimit(c, 5, i))!),
    ).career
  }
  assert.ok(c.plan.lineup.indexOf(5) < 5)
  const updated = nextSeason(c)
  assert.ok(updated.history[0].personal!.games >= 14)
  assert.equal(updated.rounds.length, 0)
  assert.equal(updated.league[0].players[5].age, 20)
  const veteran = { ...teams[0].players[0], age: 34 }
  assert.ok(skills.every((k) => agePlayer(veteran, 2, 0)[k] < veteran[k]))
  assert.ok(finals(season(contract(updated, updated.team, false))).champion >= 0)
})
test('legacy replay fixture from v0.1 and league snapshots remain stable', () => {
  const first = schedule()[0].map((clubs, i) => {
    const input = {
      clubs,
      plans: clubs.map((id) => teams[id].plan) as [(typeof teams)[0]['plan'], (typeof teams)[0]['plan']],
      seed: 1234 + i,
    }
    return { ...input, score: simulate(input).score }
  })
  assert.deepEqual(first[0].score, [101, 80])
  const migrated = readCareer(
    JSON.stringify({
      version: 1,
      manager: 'M',
      team: 0,
      plan: teams[0].plan,
      seed: 1234,
      rounds: [first],
    }),
  )
  assert.equal(migrated.version, 3)
  assert.equal(migrated.totals['y0-0'].games, 1)
  const changed = sign(migrated, 0, migrated.pool[0].uid)
  assert.deepEqual(simulate(matchInput(changed, changed.rounds[0][0])).score, [101, 80])
  assert.ok(assess(teams[0]).players[0].overall >= 35)
})
