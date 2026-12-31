import test from 'node:test'
import assert from 'node:assert/strict'
import {
  birth,
  step,
  autoChoice,
  blocked,
  gameContext,
  type Life,
  type Action,
} from '../src/rebirth/engine.ts'
import { restore, record, parseBook } from '../src/rebirth/save.ts'
import { clubs } from '../src/rebirth/seasons.ts'
import { clubProfile } from '../src/rebirth/clubs7.ts'
import { firstUnit, home, fixture } from '../src/rebirth/tour.ts'
import { power } from '../src/rebirth/rules7.ts'
function start(i = 0, edition: 6 | 7 = 7, era = 2, team = 15) {
  return birth({
    name: '七',
    seed: Math.imul(i + 1, 0x9e3779b1) >>> 0,
    story: 3,
    edition,
    origin: 0,
    era,
    ...(era === 3 ? {} : { nba: team }),
    system: i % 3,
  })
}
function until(s: Life, target: (s: Life) => boolean) {
  while (!s.ending && !target(s)) {
    assert(s.turn < 96)
    s = step(s, autoChoice(s))
  }
  return s
}
test('Vol.07 · every elimination is terminal, a title needs every preceding round', () => {
  const seen = new Set<string>()
  for (let i = 0; i < 96; i++) {
    let s = start(i, 7, i % 4, i % (clubs[i % 4]?.length ?? 1))
    while (!s.ending) {
      const old = s
      const games = old.log.filter((l) => l.turn >= s.turn - (s.turn % 12) && l.finish)
      if (old.card.id === 'game') {
        assert(fixture(old))
        const won = games.filter((l) => l.finish!.score[0] > l.finish!.score[1])
        if (old.turn % 12 >= 7) assert(old.tour!.season.wins! >= 4)
        if (old.turn % 12 >= 9) assert(won.some((l) => l.finish!.round === '门票战'))
        if (gameContext(old).final) assert(won.some((l) => l.finish!.round === '分区决赛'))
        assert(
          !games.some(
            (l) => l.finish!.round !== '常规赛' && l.finish!.score[0] < l.finish!.score[1],
          ),
        )
      }
      const previous = JSON.stringify(old.tour)
      s = step(s, autoChoice(s))
      assert.equal(JSON.stringify(old.tour), previous)
      assert(s.turn <= 96)
    }
    s.tour!.history.forEach((x) => seen.add(x.exit!))
    assert.equal(s.titles, s.tour!.history.filter((h) => h.exit === '总冠军').length)
  }
  for (const label of [
    '战绩不足 · 无缘季后赛',
    '门票战失利 · 无缘季后赛',
    '止步分区决赛',
    '总决赛惜败',
    '总冠军',
  ])
    assert(seen.has(label))
})
test('62 clubs · season-specific teammates, tactics and rivalry', () => {
  let n = 0
  for (const [era, teams] of clubs.entries())
    for (let i = 0; i < teams.length; i++) {
      for (let y = 0; y < 5; y++) {
        const c = clubProfile(era, i, y)
        assert(c.players.length >= 2 && c.coach && c.culture && c.scheme)
        assert(teams[c.rival] && i !== c.rival)
        assert(!c.parallel)
        n++
      }
      assert(clubProfile(era, i, 5).parallel)
    }
  assert.equal(n, 310)
  assert(!clubProfile(1, 7, 0).players.join().includes('皮蓬'))
  assert(clubProfile(1, 7, 2).players.join().includes('皮蓬'))
  assert.equal(clubProfile(1, 7, 4).coach, '菲尔·杰克逊')
  const [warriors, bulls] = [start(1), start(1, 7, 1, 7)].map((s) =>
    until(s, (x) => x.card.id === 'unit7'),
  )
  assert.notEqual(home(warriors)!.style, home(bulls)!.style)
  assert.notEqual(step(warriors, 'left').tour!.call, step(bulls, 'left').tour!.call)
})
test('one market, four outcomes · loyalty, starting, bench and retirement', () => {
  const s = until(start(2), (x) => x.card.id === 'market7' && x.turn % 12 === 11)
  assert(!s.ending)
  const stay = step(s, 'left'),
    bench = step(s, 'special'),
    starter = step(s, 'right')
  assert.equal(stay.team, s.team)
  assert.notEqual(starter.team, s.team)
  assert.notEqual(bench.team, s.team)
  assert.equal(starter.v.role, 58)
  assert.equal(bench.v.role, 23)
  assert(home(bench)!.strength >= 4)
  assert(home(starter)!.strength < 4)
  assert.deepEqual(starter.tour!.trust, s.tour!.trust)
  assert.equal(starter.v.coach, 30)
  assert.equal(starter.tour!.call, undefined)
  assert.equal(step(s, 'hangup').tour!.end, '主动挂靴')
  for (const life of [starter, bench, stay]) {
    const g = until(life, (x) => x.card.id === 'game')
    assert(home(g)!.players.includes(firstUnit(g)))
    assert.equal(step(g, 'left').log.at(-1)!.finish!.meeting?.team, life.team)
  }
})
test('voluntary contacts create a decision, system actions alter the playable set', () => {
  let contacts = 0
  for (let i = 0; i < 24; i++) {
    let s = until(start(i), (x) => !blocked(x, 'visit'))
    if (s.ending) continue
    s = step(s, 'visit')
    const booked = until(s, (x) => ['captain7', 'unit7'].includes(x.card.id))
    if (!booked.ending) contacts++
  }
  assert(contacts > 10)
  const game = until(start(1), (s) => s.card.id === 'game')
  assert(!power(game))
  game.tour!.rewind = 1
  assert(power(game))
  const s = step(game, 'power')
  assert.equal(s.tour!.stolen, 1)
  assert.equal(game.tour!.stolen, 0)
})
test('sponsorship can change revenue rules in either direction', () => {
  const s = until(
    birth({
      name: '林川',
      seed: 3041712678,
      story: 3,
      edition: 7,
      origin: 1,
      era: 1,
      nba: -1,
      system: 0,
    }),
    (x) => x.card.id === 'askunion',
  )
  assert(!s.ending)
  assert.equal(step(s, 'right').tour!.deal, 'school')
  let a = step(s, 'bargain')
  assert.equal(a.tour!.deal, 'iron')
  a = until(a, (x) => x.card.id === 'hearing7')
  assert(!a.ending)
  assert.equal(step(a, 'left').tour!.deal, 'school')
  assert.equal(step(a, 'right').tour!.deal, 'factory')
  assert.equal(restore(record(a)).tour!.pay, 22)
})
test('old and new deterministic replays coexist across different lifespans', () => {
  const old = until(start(10, 6), () => false),
    life = until(start(10), () => false)
  assert.equal(old.turn, 60)
  assert(!old.tour)
  const next = birth({ ...start(40).start, previous: life.seen })
  const book = { version: 1, past: [record(life), record(old)], current: record(next) }
  assert.deepEqual(parseBook(JSON.stringify(book)), book)
  assert.deepEqual(restore(record(life)), life)
  assert.deepEqual(restore(record(old)), old)
  assert.throws(() => restore({ start: old.start, moves: ['power' as Action] }))
})
test('retiring after a final cannot add a phantom season or break replay', () => {
  const s = until(start(2), (x) => x.card.id === 'market7' && x.turn % 12 === 0)
  assert(!s.ending)
  const done = step(s, 'hangup')
  assert(done.ending)
  assert.equal(done.turn, s.turn)
  assert.equal(done.tour!.history.length, done.turn / 12)
  assert.deepEqual(restore(record(done)), done)
})
test('the three special plays remain individually selectable', () => {
  const game = until(start(), (s) => s.card.id === 'game')
  game.tour!.trust[firstUnit(game)] = 3
  game.tour!.rewind = 1
  game.tour!.bonus = 'dish'
  assert(power(game, 'tandem') && power(game, 'copy') && power(game, 'power'))
  const double = step(game, 'tandem')
  assert.equal(double.tour!.copies, 0)
  assert.equal(double.tour!.stolen, 0)
  assert.equal(step(game, 'copy').tour!.copies, 1)
  assert.equal(step(game, 'power').tour!.stolen, 1)
})
test('same 128 seeds, team strength changes who reaches the playoff gate', () => {
  let strong = 0,
    weak = 0
  for (let i = 0; i < 128; i++) {
    const gate = (team: number) =>
      Number(until(start(i, 7, 2, team), (s) => s.turn === 4).tour!.season.phase === '门票战')
    strong += gate(15)
    weak += gate(14)
  }
  assert(strong > weak)
})
