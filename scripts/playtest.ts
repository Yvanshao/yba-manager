// Node >=24. No user save, network or browser is used.
import {
  birth,
  step,
  autoChoice,
  blocked,
  choices,
  gameContext,
  interpret,
  type Life,
  type Action,
} from '../src/rebirth/engine.ts'
import { ideas } from '../src/rebirth/odds.ts'
import { cards } from '../src/rebirth/cards.ts'
import { restore, record } from '../src/rebirth/save.ts'
import { issues, clubs } from '../src/rebirth/seasons.ts'
import { roll } from '../src/rebirth/draw.ts'
import assert from 'node:assert/strict'

const styles = ['自律', '整活', '任务', '社交', '财富', '随机', '探索', '拒绝系统']
const catalogue = new Set([
  ...cards.map((c) => c.id),
  ...ideas.flatMap((k) => ['ask' + k, 'end' + k]),
  ...'recruit start ticket contract presscat dance dance2 rivalry revolt hurt phone glitch coachChange game deadline seat offer rematch board lesson echo verdict interrupt chair stamp archive heir craft leave kiosk back graduates pact invoice returnLeg radioDay frequency broadcast receiver deadAir lastCall shadow mirrorStep reverse doublePay blackout shadowEnd nbaStar ringSize confetti laundry credit chalkMark silentCut shoePrint emptyAssist cupDent nameplate scoreboard'.split(
    ' ',
  ),
])
const counts: Record<string, number> = {},
  open: Record<string, number> = {},
  endings: Record<string, number> = {}
const total = (obj: Record<string, number>, k: string) => (obj[k] = (obj[k] ?? 0) + 1)
const old = process.argv.includes('--old')
const all = ['left', 'right', 'special', 'legacy', 'signature'] as Action[]
function act(s: Life, p: number): Action {
  const id = s.card.id
  const rand = roll(s.start.seed, s.turn, 178 + p)
  if (s.tickets && p !== 7 && (p === 2 || p === 6 || rand < 0.24) && s.moves.at(-1) !== 'draw')
    return 'draw'
  const avail = all.filter((a) => !blocked(s, a))
  if (p === 5) return avail[Math.floor(rand * avail.length)]
  if (p === 7) {
    if (!blocked(s, 'resist')) return 'resist'
    if (id === 'revolt') return 'left'
    if (id === 'pact') return 'right'
  }
  if (p === 6 || p === 4 || p === 3 || p === 1) {
    const free = interpret(['', '观望', '', '托人', '还价', '', '调查', ''][p])!
    if (!blocked(s, free) && rand < 0.68) return free
  }
  if (id === 'game') {
    if (!blocked(s, 'legacy')) return 'legacy'
    if (!blocked(s, 'signature') && p !== 7) return 'signature'
    if (p === 3 && gameContext(s).open) return 'special'
    if (p === 1 && rand < 0.5 && !blocked(s, 'tactic')) return 'tactic'
    return autoChoice(s)
  }
  if (
    p === 1 &&
    [
      'start',
      'glitch',
      'trial',
      'leave',
      'pact',
      'ticket',
      'contract',
      'askmeteor',
      'endmeteor',
    ].includes(id)
  )
    return id === 'start' ? 'right' : avail[0]
  if (p === 6 && s.card.settle) return 'left'
  const score = (a: Action) => {
    const e = choices(s, a)!.choice[1]
    const skill = e.skill ?? 0,
      party = e.party ?? 0,
      team = e.teamplay ?? 0,
      study = e.study ?? 0,
      training = e.training ?? 0
    return (
      [
        training * 4 + skill + (e.health ?? 0) * (s.v.health < 40 ? 2 : 0.1),
        party * 4 + (e.rebellion ?? 0) * 4 + (a === 'special' ? 3 : 0),
        [training + team, party + (e.rebellion ?? 0), study][s.system] * 4 + skill,
        team * 5 + (e.rival ?? 0) + (e.agent ?? 0) + (e.coach ?? 0),
        e.cash ?? 0,
        0,
        study + (a === 'special' ? 1 : 0),
        (e.rebellion ?? 0) * 3 + (e.mind ?? 0),
      ][p] +
      roll(s.start.seed, s.turn, avail.indexOf(a) + 940) * 0.2
    )
  }
  return avail.sort((a, b) => score(b) - score(a))[0]
}
const audit = {
  catFirst: 0,
  cat10: 0,
  catLife: 0,
  catContract: 0,
  openThreads: 0,
  eraErrors: 0,
  star: 0,
  collision: 0,
  meteor: 0,
  fusion: 0,
  free: 0,
  shop: 0,
  scout: 0,
}
const catIds = [
  'start',
  'ticket',
  'contract',
  'presscat',
  'catpaw',
  'seam',
  'fanmail',
  'flag',
  'livecam',
  'deadline',
  'laundry',
  'cupDent',
]
function run(
  i: number,
  p: number,
  phase: 'parallel' | 'sweep' | 'replay' | 'control',
  prev?: Life,
) {
  const era = phase === 'parallel' ? 2 : i % 4
  const seed = Math.imul(i + 1, 0x9e3779b1) >>> 0
  let s = birth({
    name: '林川',
    seed,
    story: 3,
    ...(old ? {} : { edition: 6 as const }),
    era,
    ...(era !== 3 ? { nba: phase === 'parallel' ? 15 : -1 } : {}),
    origin: phase === 'parallel' ? 0 : (i >> 2) % 4,
    system: phase === 'parallel' ? 0 : (i >> 4) % 3,
    ...(prev ? { previous: prev.seen, relic: 'shoes' as const } : {}),
  })
  if (phase === 'parallel') total(open, s.card.id)
  const trace = process.argv.includes('--case=' + i + ',' + p) && phase === 'sweep'
  const brief = process.argv.includes('--brief=' + i + ',' + p) && phase === 'sweep'
  while (!s.ending) {
    const action = act(s, p)
    if (action !== 'draw') {
      total(counts, s.card.id)
      if (
        phase === 'parallel' &&
        ['inspect', 'bargain', 'contact', 'wait', 'resist'].includes(action)
      )
        audit.free++
    }
    s = step(s, action)
    if (trace) {
      const l = s.log.at(-1)!
      console.log(
        l.turn + 1,
        s.seen[l.turn] ?? 'draw',
        l.title,
        l.choice,
        l.result,
        l.reaction ?? '',
        l.changes.join('/'),
      )
    }
  }
  if (brief)
    console.log(
      JSON.stringify({
        i,
        p,
        era,
        seed,
        team: s.team,
        wins: s.wins,
        titles: s.titles,
        ending: s.ending,
        skills: s.skills,
        future: s.plot?.future,
        links: s.plot?.links,
        achievements: s.achievements,
        history: s.log
          .filter((l) => l.title !== '技能抽取')
          .map(
            (l) =>
              s.seen[l.turn] +
              (l.finish
                ? ' ' + l.finish.score.join('-') + (l.finish.champion ? '冠' : '')
                : s.seen[l.turn].match(
                      /^(ask|end|recruit|return|chair|pact|leave|invoice|gradu|back|contract|heir|deadline|kiosk|stamp|radioDay|shadow)/,
                    )
                  ? ' ' + l.choice
                  : ''),
          ),
      }),
    )
  if (trace) console.log(s.ending, s.titles, s.skills, s.achievements, s.plot)
  if (phase === 'parallel') {
    const cat = s.seen.findIndex((id) => catIds.includes(id))
    audit.catFirst += Number(cat === 0)
    audit.cat10 += Number(cat >= 0 && cat < 10)
    audit.catLife += Number(cat >= 0)
    audit.catContract += Number(s.seen.includes('contract'))
  }
  if (phase === 'sweep') {
    total(endings, s.ending)
    audit.openThreads += Number(
      !!(
        s.plot?.active.length ||
        s.story?.pending.length ||
        s.story?.suspended ||
        s.plot?.prospect === 'pending'
      ),
    )
    audit.collision += Number(s.achievements.includes('同时赴两场约'))
    audit.meteor += Number(s.seen.includes('askmeteor'))
    audit.fusion += Number(s.skills.some((k) => k >= 8))
    audit.scout += Number(s.flags.includes('scout'))
    audit.shop += Number(s.flags.includes('leave'))
    audit.star += Number(s.seen.includes('askstar'))
    for (const l of s.log) {
      const f = l.finish,
        m = f?.meeting
      if (
        m &&
        !issues[era]?.[Math.floor(l.turn / 12)]?.stars.some(
          ([club, name]) => name === m.name && clubs[era][club] === m.team,
        )
      )
        audit.eraErrors++
      if (f && era === 3 && (m || f.matchup)) audit.eraErrors++
    }
    if (i % 32 === 0) assert.deepEqual(restore(record(s)), s)
  }
  assert.equal(s.turn, 60)
  return s
}
function overlap(a: Life, b: Life, turns: number) {
  const filtered = (s: Life) => new Set(s.seen.slice(0, turns).filter((id) => id !== 'game'))
  const x = filtered(a),
    y = filtered(b)
  return [...x].filter((id) => y.has(id)).length / new Set([...x, ...y]).size
}
const avg = (ns: number[]) => +((100 * ns.reduce((a, b) => a + b, 0)) / ns.length).toFixed(2)
const fixed = Array.from({ length: 256 }, (_, i) => run(i, i % 8, 'parallel'))
const averages = [10, 20].map((t) =>
  avg(fixed.slice(0, 128).map((a, i) => overlap(a, fixed[i + 128], t))),
)
const perStyle = []
let branches = 0,
  skills = 0,
  links = 0,
  differentEndings = 0
for (let p = 0; p < 8; p++) {
  let wins = 0,
    titles = 0,
    cat = 0
  for (let i = 0; i < 128; i++) {
    const s = run(i, p, 'sweep')
    wins += s.wins
    titles += s.titles
    cat += Number(s.seen.includes('contract'))
    if (i < 16) run(i + 3000, p, 'replay', s)
    if (
      process.argv.includes('--find') &&
      (s.seen.includes('askmeteor') ||
        s.seen.includes('contract') ||
        (s.achievements.includes('同时赴两场约') && s.flags.includes('scout')))
    )
      console.log(i, p, s.ending, s.titles, s.seen.includes('askmeteor') ? 'meteor' : '')
  }
  perStyle.push([styles[p], wins, titles, cat])
}
const outcomes = (s: Life) =>
  s.flags
    .filter((k) => !k.startsWith('used'))
    .sort()
    .join()
for (let i = 0; i < 128; i++) {
  const a = run(i, 0, 'control'),
    b = run(i, 6, 'control')
  differentEndings += Number(a.ending !== b.ending)
  branches += Number(outcomes(a) !== outcomes(b))
  skills += Number([...a.skills].sort().join() !== [...b.skills].sort().join())
  links += Number(JSON.stringify(a.plot?.links) !== JSON.stringify(b.plot?.links))
}
console.log(
  JSON.stringify({
    old,
    open,
    averages,
    perStyle,
    audit,
    endings,
    branches,
    skills,
    links,
    differentEndings,
    all: catalogue.size,
    observed: Object.keys(counts).length,
    missing: [...catalogue].filter((k) => !counts[k]),
    extra: Object.keys(counts).filter((k) => !catalogue.has(k)),
  }),
)
