import assert from 'node:assert/strict'
import {
  birth,
  step,
  autoChoice,
  blocked,
  major,
  type Life,
  type Action,
} from '../src/rebirth/engine.ts'
import { roll } from '../src/rebirth/draw.ts'
import { home, seasonNo } from '../src/rebirth/tour.ts'
import { restore, record } from '../src/rebirth/save.ts'
type Counts = Record<string, number>
function count(c: Counts, k: string) {
  c[k] = (c[k] ?? 0) + 1
}
const rank = (c: Counts) => Object.entries(c).sort((a, b) => b[1] - a[1])
const seed = (i: number) => Math.imul(i + 1, 0x9e3779b1) >>> 0
const trace = Number(process.argv[2] ?? -1)
function decide(s: Life, i: number): Action {
  const p = (i + Math.floor(i / 8)) % 8,
    r = roll(s.start.seed, s.turn, 788 + s.moves.length)
  const can = (a: Action) => !blocked(s, a)
  if (s.arc?.post) {
    if (s.card.id === 'second8') return p === 3 || r < 0.12 ? 'left' : 'right'
    if (s.card.id === 'work8' && s.arc.post.offers.includes('球队老板')) return 'left'
    return r < 0.5 ? 'left' : 'right'
  }
  if (p === 1 && can('visit') && r < 0.7) return 'visit'
  if (p === 2 && can('draw')) return 'draw'
  if (p === 3 && can('resist')) return 'resist'
  if (p === 4 && ['market7', 'choice7', 'waive7'].includes(s.card.id)) return 'left'
  if (p === 5) {
    if (can('bargain')) return 'bargain'
    if (['askunion', 'shares8'].includes(s.card.id)) return 'left'
    if (['hearing7', 'receipt8'].includes(s.card.id)) return 'right'
    if (
      s.card.id !== 'game' &&
      can('right') &&
      (s.card.right[1].cash ?? 0) > (s.card.left[1].cash ?? 0)
    )
      return 'right'
  }
  if (p === 6 && can('rest') && r < 0.65) return 'rest'
  if (p === 7 || r < 0.19) {
    const actions: Action[] = [
      'left',
      'right',
      'special',
      'relay',
      'dash',
      'mentor',
      'favor',
      'decoy',
      'rescue',
      'power',
      'copy',
      'tandem',
      'legacy',
      'signature',
      'contact',
      'inspect',
      'rest',
      'tactic',
      'wait',
      'resist',
    ]
    const list = actions.filter(can)
    return list[Math.floor(roll(s.start.seed, s.turn, 956) * list.length)]
  }
  return autoChoice(s)
}
function simulate(edition: 7 | 8, n: number) {
  const events: Counts = {},
    ends: Counts = {},
    base: Counts = {},
    jobs: Counts = {},
    special: Counts = {},
    examples: Counts = {},
    open: Counts = {},
    spans: Counts = {}
  let seasons = 0,
    finals = 0,
    crowns = 0,
    transfers = 0,
    routine = 0,
    games = 0,
    last = -1,
    rare = 0
  const lengths: number[] = [],
    starts: Set<string>[] = []
  for (let i = 0; i < n; i++) {
    if (trace >= 0 && trace !== i) continue
    const era = i % 4
    let s = birth({
      edition,
      story: 3,
      name: '林川',
      seed: seed(i),
      origin: (i >> 2) & 3,
      system: (i >> 4) % 3,
      era,
      ...(era === 3 ? {} : { nba: -1 }),
    })
    let year = -1,
      phase = 0
    if (trace >= 0) console.log(i, s.team, s.start.seed)
    last = -1
    while (!s.ending) {
      const before = s,
        d = s.turn % 12,
        id = s.card.id,
        a = decide(s, i)
      assert(s.moves.length < 240)
      if (!s.arc?.post && year !== seasonNo(s)) {
        year = seasonNo(s)
        phase = 0
        seasons++
      }
      if (s.card.star8) assert(home(s)?.players.includes(s.card.star8))
      if (id.startsWith('mentor') && !id.startsWith('mentorReturn')) assert(s.card.star8)
      s = step(s, a)
      if (a === 'draw') continue
      const l = s.log.at(-1)!,
        f = l.finish
      if (trace >= 0)
        console.log(s.seen.length, year + 1, id, l.choice, f?.score.join(':') ?? '', l.result)
      if (!major(before)) routine++
      if (s.team !== before.team) {
        transfers++
        assert(!s.tour!.call)
      }
      if (before.arc?.post) {
        assert(!f)
        assert.equal(before.turn, s.turn)
        assert.equal(seasonNo(s), year)
        continue
      }
      if (['mentor', 'relay', 'decoy', 'dash', 'rescue', 'favor'].includes(a)) count(special, a)
      if (f) {
        games++
        if (last >= 0) count(spans, String(s.seen.length - last))
        last = s.seen.length
        assert(!before.tour!.season.exit)
        assert.equal(d, [3, 7, 9, 11][phase])
        if (f.meeting) assert(home(before)?.players.includes(f.meeting.name))
        if (f.matchup) assert.notEqual(f.matchup.team, f.matchup.opponent)
        if (d === 11) finals++
        const won = f.score[0] > f.score[1]
        assert.equal(f.champion, d === 11 && won)
        if (f.champion) crowns++
        phase = d === 3 ? (s.tour!.season.wins! >= 4 ? 1 : -1) : won ? phase + 1 : -1
      }
      if (id === 'rehab7') phase = s.tour!.season.wins! >= 4 ? 1 : -1
      if (d === 11) assert.equal(s.tour!.history.at(-1)?.exit === '总冠军', !!f?.champion)
    }
    assert.equal(s.tour!.history.length, s.turn / 12)
    assert.equal(s.tour!.history.filter((h) => h.exit === '总冠军').length, s.titles)
    if (i % 16 === 0) assert.deepEqual(restore(record(s)), s)
    lengths.push(s.seen.length)
    if (s.seen.some((id) => ['portal8', 'turnstile7', 'askmeteor'].includes(id))) rare++
    count(ends, s.ending.split(' · ')[0])
    count(base, s.arc?.post?.ending ?? s.ending)
    count(jobs, s.arc?.post?.job ?? '封存')
    for (const id of new Set(s.seen)) {
      count(events, id)
      examples[id] ??= i
    }
    if (s.arc?.post?.job) examples[s.arc.post.job] ??= i
    if (s.arc?.revenge) examples.revenge ??= i
    if (s.moves.includes('relay')) examples.relay ??= i
    if (s.moves.includes('favor')) examples.favor ??= i
    if (s.seen.includes('shares8') && s.arc?.post?.job === '球队老板') examples.factory ??= i
    if (trace >= 0) {
      console.log(s.ending, s.achievements)
      return
    }
    const fixed = birth({
      edition,
      story: 3,
      name: '林川',
      seed: seed(i),
      origin: 0,
      system: 1,
      era: 2,
      nba: 15,
    })
    let e = fixed
    for (let k = 0; k < 10 && !e.ending; k++) e = step(e, autoChoice(e))
    count(open, e.seen[0])
    starts.push(new Set(e.seen))
  }
  let pairs = 0,
    similarity = 0
  starts.forEach((a, i) => {
    for (const b of starts.slice(0, i)) {
      pairs++
      similarity += [...a].filter((x) => b.has(x)).length / new Set([...a, ...b]).size
    }
  })
  console.log(
    JSON.stringify({
      edition,
      n,
      seasons,
      games,
      finals,
      crowns,
      transfers,
      rare,
      mean: lengths.reduce((a, b) => a + b) / n,
      min: Math.min(...lengths),
      max: Math.max(...lengths),
      daily: routine / n,
      spans,
      special,
      open,
      similarity: similarity / pairs,
      ends: rank(ends),
      topBase: rank(base).slice(0, 4),
      jobs,
      events: Object.fromEntries(
        rank(events).filter(
          ([k]) =>
            k.endsWith('8') ||
            k.startsWith('mentor') ||
            ['start', 'askunion', 'hearing7', 'turnstile7', 'askmeteor'].includes(k),
        ),
      ),
      examples: Object.fromEntries(
        Object.entries(examples).filter(
          ([k]) =>
            k.endsWith('8') ||
            k.startsWith('mentor') ||
            /[^a-zA-Z0-9]/.test(k) ||
            ['revenge', 'relay', 'favor', 'factory'].includes(k),
        ),
      ),
    }),
  )
}
if (trace < 0) simulate(7, 512)
simulate(8, 512)
