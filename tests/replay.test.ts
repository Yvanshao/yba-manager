import test from 'node:test'
import assert from 'node:assert/strict'
import {
  autoChoice,
  birth,
  step,
  blocked,
  gameContext,
  major,
  familiar,
  type Life,
  type Start,
} from '../src/rebirth/engine.ts'
import { record, parseBook, restore } from '../src/rebirth/save.ts'
import { clubs, issues } from '../src/rebirth/seasons.ts'
import { east, edition, guest, offers, rivalTeam, seasonIndex } from '../src/rebirth/nba.ts'
import { routePlan } from '../src/rebirth/routes.ts'

function create(seed: number, opts: Partial<Start> = {}) {
  return birth({ story: 3, seed, name: '测试', origin: 0, system: 1, era: 2, nba: 15, ...opts })
}
function until(s: Life, t = 60) {
  while (s.turn < t) s = step(s, autoChoice(s))
  return s
}

test('NBA issues are aligned with the season and the opening clubs, with no self-matches', () => {
  assert.deepEqual(
    clubs.map((c) => c.length),
    [9, 23, 30],
  )
  assert.equal(new Set(issues.flat().map((i) => i.season)).size, 15)
  const cast = new Set()
  for (const [era, list] of clubs.entries()) {
    assert.equal(new Set(list).size, list.length)
    for (const [year, issue] of issues[era].entries()) {
      assert.ok(issue.source.endsWith(issue.season))
      assert.ok(east(era, issue.stars[0][0], year))
      assert.ok(!east(era, issue.stars[1][0], year))
      for (const [team, name] of issue.stars) {
        assert.ok(list[team])
        cast.add(name)
      }
    }
    for (const [nba, team] of list.entries()) {
      let s = create((nba + 1) * 29103, { era, nba })
      assert.equal(s.team, team)
      while (!s.ending) {
        assert.equal(edition(s), issues[era][Math.floor(s.turn / 12)])
        assert.notEqual(s.team, rivalTeam(s))
        if (s.card.id === 'nbaStar') assert.equal(guest(s).ally, guest(s).team === s.team)
        if (s.card.id === 'game') assert.doesNotMatch(s.card.title, /保级/)
        if (s.card.id === 'phone') {
          const [a, b] = offers(s)
          assert.equal(new Set([a, b, s.team, rivalTeam(s)]).size, 4)
          assert.equal(step(s, 'left').team, a)
          assert.equal(step(s, 'right').team, b)
        }
        s = step(s, autoChoice(s))
        const f = s.log.at(-1)?.finish
        if (f) {
          const m = f.matchup!
          assert.ok(
            m && list.includes(m.team) && list.includes(m.opponent) && m.opponent !== m.team,
          )
          if (m.final)
            assert.notEqual(
              east(era, list.indexOf(m.team), Math.floor((s.turn - 1) / 12)),
              east(era, list.indexOf(m.opponent), Math.floor((s.turn - 1) / 12)),
            )
          if (f.meeting) assert.equal(f.meeting.team, f.meeting.ally ? m.team : m.opponent)
        }
      }
      assert.equal(seasonIndex(s), 4)
      assert.deepEqual(restore(record(s)), s)
    }
  }
  console.log('NBA NPCs', cast.size)
})

test('teammate receives a real pass, scouting changes outcomes, rematches retain the score', () => {
  let swing = false
  for (let seed = 1; seed < 150; seed++) {
    let s = step(step(create(seed * 987673), 'left'), 'right')
    assert.equal(s.card.id, 'nbaStar')
    assert.equal(guest(s).name, '斯蒂芬·库里')
    assert.ok(blocked(s, 'special') && blocked(s, 'rest'))
    const play = step(step(s, 'draw'), 'right')
    assert.equal(gameContext(play).teammate, '斯蒂芬·库里')
    const trained = step(play, 'special').log.at(-1)!
    const other = step(step(step(s, 'draw'), 'left'), 'special').log.at(-1)!
    assert.equal(trained.finish!.target, '斯蒂芬·库里')
    assert.ok(trained.changes.some((a) => a.includes('赛前演练')))
    assert.ok(!other.changes.some((a) => a.includes('赛前演练')))
    if (trained.finish!.hit && !other.finish!.hit) swing = true
  }
  assert.ok(swing)
  const rival = until(create(1, { nba: 4 }), 2)
  assert.equal(guest(rival).ally, false)
  assert.equal(guest(rival).name, '斯蒂芬·库里')
  const repeat = until(create(1, { nba: 0 }), 4)
  let player = repeat
  while (player.turn < 27 && player.card.id !== 'nbaStar')
    player = step(player, player.card.id === 'phone' ? 'rest' : autoChoice(player))
  assert.equal(player.card.id, 'nbaStar')
  const memory = [...player.log].reverse().find((l) => l.finish?.meeting?.name === '勒布朗·詹姆斯')!
    .finish!.score
  assert.ok(player.card.text.includes(memory.join('∶')))
})

test('reincarnation routes change opening, decisions, game modifiers, finale and archive replay', () => {
  let s = until(create(731))
  const history = [record(s)]
  for (const [id, finale] of [
    ['radioDay', 'lastCall'],
    ['shadow', 'shadowEnd'],
    ['start', 'returnLeg'],
  ]) {
    s = create(731, { previous: s.seen })
    assert.equal(s.card.id, id)
    s = until(s, 7)
    if (id !== 'start') assert.ok(routePlan(s))
    s = until(s, 35)
    assert.deepEqual(restore(record(s)), s)
    s = until(s)
    assert.ok(s.seen.includes(finale))
    history.unshift(record(s))
  }
  assert.deepEqual(parseBook(JSON.stringify({ version: 1, past: history })).past, history)
})

test('old saves and future league stay independent, reject invalid NBA/previous fields', () => {
  const legacy = until(create(322, { nba: undefined }))
  assert.ok(!legacy.seen.includes('nbaStar'))
  assert.deepEqual(restore(record(legacy)), legacy)
  const future = until(create(35, { era: 3, nba: undefined, previous: legacy.seen }))
  assert.ok(!future.seen.includes('nbaStar') && !future.log.some((l) => l.finish?.matchup))
  assert.deepEqual(restore(record(future)), future)
  for (const bad of [
    { nba: 30 },
    { nba: -2 },
    { nba: 0, era: 3 },
    { nba: 2, era: -1 },
    { nba: 9, era: 0 },
    { previous: ['game'] },
    { previous: Array(60).fill('<>') },
  ]) {
    assert.throws(() => restore({ start: { ...legacy.start, ...bad }, moves: [] }))
  }
})

test('100 paired careers: repeat protection changes the event pool, familiar skip excludes major choices', () => {
  let total = 0,
    shared = 0,
    fixed = 0,
    control = 0,
    baseline = 0,
    skippable = 0
  for (let i = 0; i < 100; i++) {
    const a = until(create((i * 2 + 1) * 987673))
    const b = until(create((i * 2 + 2) * 987673))
    let replay = create((i * 2 + 2) * 987673, { previous: a.seen })
    while (!replay.ending) {
      const t = replay.turn
      if (familiar(replay)) {
        skippable++
        assert.ok(!major(replay) && replay.card.id !== 'game')
      }
      if (t % 4 !== 3) {
        total++
        control += Number(a.seen.includes(b.seen[t]))
        baseline += Number(a.seen[t] === b.seen[t])
        shared += Number(a.seen.includes(replay.card.id))
        fixed += Number(a.seen[t] === replay.card.id)
      }
      replay = step(replay, autoChoice(replay))
    }
  }
  console.log('paired lives', { total, control, shared, baseline, fixed, skippable })
  assert.ok(shared < control * 0.7 && fixed < baseline * 0.4 && skippable > 0)
})

test('variable choices over 4 eras and successive lives cannot strand a story or lose an ending', () => {
  for (let i = 0; i < 64; i++) {
    let previous: string[] | undefined
    for (let generation = 0; generation < 4; generation++) {
      const era = i % 4
      let s = create(10007 * (i + generation * 64), {
        era,
        nba: era === 3 ? undefined : -1,
        system: -1,
        origin: -1,
        previous,
        relic: generation ? 'ring' : undefined,
      })
      while (!s.ending) {
        const a = (i + s.turn + generation) % 3 === 0 ? 'left' : 'right'
        s = step(s, blocked(s, a) ? autoChoice(s) : a)
      }
      assert.equal(s.seen.length, 60)
      assert.equal(s.story?.pending.length, 0)
      assert.ok(!s.story?.suspended)
      assert.ok(s.seen.includes(['returnLeg', 'lastCall', 'shadowEnd', 'returnLeg'][generation]))
      assert.deepEqual(restore(record(s)), s)
      previous = s.seen
    }
  }
})
