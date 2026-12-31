// Node 24. The two controls deliberately use the Vol.06 policy (no new powers).
import assert from 'node:assert/strict'
import {
  birth,
  step,
  gameContext,
  autoChoice,
  blocked,
  type Life,
  type Action,
} from '../src/rebirth/engine.ts'
import { home, firstUnit } from '../src/rebirth/tour.ts'
import { clubs } from '../src/rebirth/seasons.ts'
import { roll } from '../src/rebirth/draw.ts'
import { restore, record } from '../src/rebirth/save.ts'

const example = Number(process.argv.find((x) => x.startsWith('--life='))?.slice(7))
function decide(s: Life, i: number): Action {
  const p = (i + Math.floor(i / 8)) % 8
  const can = (a: Action) => !blocked(s, a)
  const random = roll(s.start.seed, s.turn, 880)
  if (p === 1 && can('visit') && random < 0.6) return 'visit'
  if (p === 2 && can('draw')) return 'draw'
  if (p === 3 && can('resist')) return 'resist'
  if (p === 4 && s.card.id === 'market7') return 'left'
  if (p === 5 && can('bargain')) return 'bargain'
  if (
    p === 6 &&
    ['leave', 'askunion', 'turnstile7', 'hearing7', 'pact'].includes(s.card.id) &&
    can('left')
  )
    return 'left'
  if (p === 7 || random < 0.24) {
    const actions: Action[] = [
      'left',
      'right',
      'special',
      'power',
      'copy',
      'tandem',
      'signature',
      'legacy',
      'contact',
      'inspect',
      'tactic',
      'rest',
      'resist',
    ]
    const list = actions.filter(can)
    return list[Math.floor(random * list.length)]
  }
  return autoChoice(s)
}
function batch(version: 6 | 7, n: number, policy: boolean) {
  const ends: Record<string, number> = {},
    years: Record<string, number> = {},
    event: Record<string, number> = {},
    samples: Record<string, number> = {}
  let seasons = 0,
    illegal = 0,
    crowns = 0,
    invalid = 0,
    playoff = 0,
    finals = 0,
    moves = 0,
    changes = 0,
    clubsSeen = new Set(),
    firstTeam = 0
  const systems = Array.from({ length: 3 }, () => ({ lives: 0, used: 0, retries: 0, copies: 0 }))
  for (let i = 0; i < n; i++) {
    if (Number.isFinite(example) && i !== example) continue
    const era = i % 4,
      seed = Math.imul(i + 1, 0x9e3779b1) >>> 0
    let s = birth({
      seed,
      edition: version,
      story: 3,
      name: '林川',
      era,
      ...(era !== 3 ? { nba: -1 } : {}),
      origin: (i >> 2) % 4,
      system: (i >> 4) % 3,
    })
    let regular = false,
      gate = false,
      semi = false,
      eliminated = false
    const trace = i === example
    if (trace) console.log('START', i, seed, era, s.team, s.system, s.origin, s.age)
    if (era !== 3) clubsSeen.add(era + '/' + s.team)
    const counts = systems[s.system]
    counts.lives++
    while (!s.ending) {
      const a = policy ? autoChoice(s, false) : decide(s, i)
      const d = s.turn % 12,
        g = s.card.id === 'game' && a !== 'draw' ? gameContext(s) : undefined
      if (!d && a !== 'draw') {
        seasons++
        regular = gate = semi = eliminated = false
      }
      if (g && d === 9) {
        playoff++
        if (!regular || !gate || eliminated) illegal++
      }
      const bad = g?.final && (!gate || eliminated || (version === 7 && (!regular || !semi)))
      if (g?.final) finals++
      if (bad) illegal++
      if (g && s.tour) {
        assert.notEqual(g.big && !g.final, true)
        assert(!eliminated)
        if (home(s)) assert.ok(home(s)!.players.includes(firstUnit(s)))
      }
      const before = s
      s = step(s, a)
      moves++
      assert(s.moves.length <= 240)
      if (a === 'draw') continue
      const line = s.log.at(-1)!,
        f = line.finish
      if (trace)
        console.log(
          s.turn,
          before.card.id,
          line.title,
          line.choice,
          f?.score.join(':') ?? '',
          line.result,
        )
      if (s.team !== before.team) {
        changes++
        assert.equal(s.tour?.call, undefined)
        if (s.tour) assert.equal(s.v.coach, 30)
        if (era !== 3) assert.ok(clubs[era].includes(s.team))
      }
      if (s.tour && f?.matchup && d >= 9) {
        const out = s.log
          .filter((l) => l.turn >= before.turn - d + 7 && l.turn < before.turn && l.finish)
          .map((l) => l.finish!.matchup?.opponent)
        assert(!out.includes(f.matchup.opponent))
      }
      if (f?.matchup) assert.notEqual(f.matchup.opponent, f.matchup.team)
      if (f?.meeting && s.tour) {
        assert.equal(f.meeting.team, before.team)
        assert.ok(home(before)!.players.includes(f.meeting.name))
      }
      if (d === 3) regular = (s.tour?.season.wins ?? 0) >= 4
      if (d === 7) gate = s.wins > before.wins
      if (d === 9) semi = s.wins > before.wins
      if (s.tour && d !== 11 && s.tour.season.exit) eliminated = true
      if (f?.champion) {
        crowns++
        if (bad || !g?.final || f.score[0] <= f.score[1]) invalid++
      }
      if (s.tour && d === 11) {
        const r = s.tour.history.at(-1)!
        assert.ok(r.exit)
        assert.equal(r.exit === '总冠军', !!f?.champion)
        assert.equal(r.phase, '休赛期')
      }
      if (['power', 'copy', 'tandem'].includes(a)) counts.used++
    }
    if (s.tour) {
      assert.equal(s.tour.history.length, s.turn / 12)
      assert(!s.plot!.active.length)
      counts.retries += s.tour.stolen
      counts.copies += s.tour.copies
      if (!s.tour.transfers) firstTeam++
    }
    if (i % 16 === 0 || trace) assert.deepEqual(restore(record(s)), s)
    for (const k of new Set(s.seen)) {
      event[k] = (event[k] ?? 0) + 1
      samples[k] ??= i
    }
    ends[s.ending] = (ends[s.ending] ?? 0) + 1
    years[s.turn / 12] = (years[s.turn / 12] ?? 0) + 1
    if (trace) console.log('END', s.ending, s.tour?.end, s.titles, s.team, s.tour?.history)
  }
  if (version === 7) assert.equal(illegal + invalid, 0)
  const stats = Object.fromEntries(
    'unit7 captain7 market7 waive7 choice7 rehab7 askunion hearing7 turnstile7 camp7 endmeteor leave back graduates'
      .split(' ')
      .map((k) => [k, [event[k] ?? 0, samples[k]]]),
  )
  console.log(
    JSON.stringify({
      version,
      policy,
      years,
      seasons,
      playoff,
      finals,
      crowns,
      illegal,
      invalid,
      moves,
      changes,
      firstTeam: version === 7 ? firstTeam : undefined,
      clubs: clubsSeen.size,
      types: Object.keys(ends).length,
      top: Object.entries(ends)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5),
      stats,
      systems,
    }),
  )
}
if (!Number.isFinite(example)) {
  batch(6, 256, true)
  batch(7, 256, true)
}
batch(7, 1024, false)
