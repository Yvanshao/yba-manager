import { progress, offSeason, trainingLimit } from './life.ts'
import { agentFor, clubFit, newLife, validateLife, type Life } from './agency.ts'
import { offseason, playoffSize, release } from './world.ts'
import {
  mascotFit,
  talent,
  assess,
  agePlayer,
  boost,
  chemistry,
  coach,
  firstStaff,
  market,
  refresh,
  rookie,
  staffPay,
  staffCap,
  cap,
  payroll,
  uniqueNumbers,
  type Coach,
} from './people.ts'
import { teams, random, skills, positions, clamp, type Plan, type Team, type Player } from './league.ts'
import { simulate, type Pair, type Input, type Order, type Stat } from './match.ts'

export type Result = Input & { score: Pair }
export type Total = Stat & { games: number; name: string }
export type History = {
  season: number
  champion: string
  w: number
  l: number
  award: string
  rank?: number
  mvp?: string
  rookie?: string
  table?: { id: number; w: number; l: number }[]
  moves?: string[]
  club?: string
  personal?: Total
}
export type Career = {
  version: 3
  life?: Life
  picks: number[]
  field: number
  drafted: boolean
  dealt: boolean
  released?: string[]
  moves: string[]
  manager: string
  team: number
  seed: number
  plan: Plan
  rounds: Result[][]
  league: Team[]
  season: number
  staff: Coach[]
  fantasy: boolean
  mascot: number
  totals: Record<string, Total>
  history: History[]
  hero: number
  trained: boolean
  news: string[]
  pool: Player[]
  cameoUsed: boolean
  trust: number
}
export const fixtures = schedule()
export const regular = fixtures.length
export function schedule(size = 8) {
  const ring = Array.from({ length: size }, (_, i) => i)
  if (size % 2) ring.push(-1)
  const n = ring.length
  const first = Array.from({ length: n - 1 }, (_, r) => {
    const pairs: Pair[] = []
    for (let i = 0; i < n / 2; i++) {
      const a = ring[i],
        b = ring[n - 1 - i]
      if (a !== -1 && b !== -1) pairs.push((i + r) % 2 ? [b, a] : [a, b])
    }
    ring.splice(1, 0, ring.pop()!)
    return pairs
  })
  return first.concat(first.map((round) => round.map(([a, b]): Pair => [b, a])))
}
export const seasonLength = (c: Career) => 2 * (c.league.length - 1 + (c.league.length % 2))
export function createCareer(
  manager: string,
  team: number,
  seed: number,
  source = teams,
  hero = -1,
  fantasy = false,
): Career {
  const league = structuredClone(source.map(assess))
  const taken = new Set(league.flatMap((t) => t.players.map((p) => p.uid)))
  return {
    life: hero >= 0 ? { ...newLife(), locked: true } : undefined,
    version: 3,
    picks: league.map((t) => t.id),
    field: playoffSize(league.length),
    drafted: false,
    dealt: false,
    moves: [],
    manager,
    team,
    seed,
    plan: league[team].plan,
    league,
    rounds: [],
    season: 1,
    staff: firstStaff(team),
    fantasy,
    mascot: team % 5,
    totals: {},
    history: [],
    hero,
    trained: false,
    news: [],
    pool: market(1).filter((p) => !taken.has(p.uid)),
    cameoUsed: false,
    trust: 0,
  }
}
export const winner = (game: Result) => game.clubs[game.score[0] > game.score[1] ? 0 : 1]
export function standings(c: Career) {
  const table = c.league.map((t) => ({ id: t.id, w: 0, l: 0, diff: 0, pf: 0 }))
  for (const round of c.rounds.slice(0, seasonLength(c)))
    for (const { clubs, score } of round) {
      clubs.forEach((id, i) => {
        const row = table[id],
          diff = score[i] - score[1 - i]
        if (diff > 0) row.w++
        else row.l++
        row.diff += diff
        row.pf += score[i]
      })
    }
  return table.sort((a, b) => b.w - a.w || b.diff - a.diff || b.pf - a.pf || a.id - b.id)
}
export const finalsStart = (c: Career) => seasonLength(c) + Math.log2(c.field) - 1
export function stage(round: number, n = regular, field = 4) {
  if (round < n) return '常规赛 · 第 ' + (round + 1) + ' 轮'
  const left = field / 2 ** (round - n)
  return left > 4
    ? left + ' 强淘汰赛'
    : left === 4
      ? '半决赛'
      : '总决赛 · G' + (round - n - Math.log2(field) + 2)
}
export function finals(c: Career) {
  const wins = c.league.map(() => 0)
  for (const [game] of c.rounds.slice(finalsStart(c))) wins[winner(game)]++
  return { wins, champion: wins.indexOf(2) }
}
export const usesConferences = (c: Career) => c.field === 16 && c.league.every((t) => !!t.conference)

export function advanceRegular(c: Career, limit = seasonLength(c)) {
  const end = Math.min(seasonLength(c), c.rounds.length + limit)
  let next = c
  while (next.rounds.length < end) next = playRound(next).career
  return next
}

export function nextPairs(c: Career): Pair[] {
  const r = c.rounds.length,
    n = seasonLength(c)
  if (r < n) return schedule(c.league.length)[r]
  if (finals(c).champion >= 0) return []
  const rank = standings(c).map((row) => row.id)
  const previous = c.rounds[Math.min(r, finalsStart(c)) - 1]
  if (usesConferences(c) && r < finalsStart(c)) {
    const alive = r === n ? rank : previous.map(winner)
    return ['东区', '西区'].flatMap((region) => {
      const seeds = rank
        .filter((id) => alive.includes(id) && c.league[id].conference === region)
        .slice(0, 8)
      return seeds.slice(0, seeds.length / 2).map((id, i): Pair => [id, seeds[seeds.length - 1 - i]])
    })
  }
  const ids =
    r === n
      ? rank.slice(0, c.field)
      : previous.map(winner).sort((a, b) => rank.indexOf(a) - rank.indexOf(b))
  if (r === finalsStart(c) + 1) ids.reverse()
  return ids.slice(0, ids.length / 2).map((id, i) => [id, ids[ids.length - 1 - i]])
}
export function headline(c: Career, line: string) {
  return [line, ...c.news].slice(0, 6)
}
export function replaceTeam(c: Career, t: Team) {
  return { ...c, league: c.league.map((team) => (team.id === t.id ? assess(t) : team)) }
}
export function hire(c: Career, k: Coach) {
  const staff = c.staff.map((old, i) => (i === k.role ? k : old))
  if (c.hero >= 0 || staffPay(staff) > staffCap) throw Error('教练预算不足或无聘用权限')
  return { ...c, staff, news: headline(c, k.name + ' 加入教练组，开始磨合。') }
}
export function sign(c: Career, id: number, uid: string) {
  const team = c.league[c.team],
    p = c.pool.find((p) => p.uid === uid)
  if (!p || c.released?.includes(uid) || c.hero >= 0 || team.players[id]?.pos !== p.pos)
    throw Error('只能替换同位置球员')
  const players = [...team.players]
  const old = players[id]
  players[id] = { ...p, years: p.years ?? 2 }
  const t = { ...team, players: uniqueNumbers(players) }
  if (payroll(t) > cap && payroll(t) >= payroll(team)) throw Error('超出工资帽')
  return {
    ...replaceTeam(c, t),
    pool: [...c.pool.filter((a) => a !== p), release(old)],
    released: [...(c.released ?? []), old.uid],
    moves: [...c.moves, '签入 ' + p.name + '，替换 ' + old.name],
    news: headline(c, '签下 ' + p.name + '，' + old.name + ' 离队。'),
  }
}
export function train(c: Career, id: number, index: number) {
  if (c.trained || !nextPairs(c).length || (c.hero >= 0 && id !== c.hero))
    throw Error('本轮没有训练机会')
  const t = c.league[c.team],
    p = t.players[id],
    k = skills[index]
  if (!p || !k || p[k] >= trainingLimit(c, id, index)) throw Error('请选择未满级的项目')
  const { growth } = chemistry(c.staff, c.plan, t.players)
  const threshold = clamp(
    (c.life ? (agentFor(c.life).growth - 55) * 0.003 : 0) +
      0.02 +
      talent(p) * 0.03 +
      growth * 0.57 +
      (26 - p.age) * 0.02 +
      (p.persona === c.staff[3].trait ? 0.1 : 0),
    0.04,
    0.85,
  )
  const gain = random(c.seed + c.rounds.length * 13267 + id)() < threshold ? 2 : 1
  const actual = Math.min(trainingLimit(c, id, index) - p[k], gain)
  const next = { ...p, [k]: clamp(p[k] + actual), mood: clamp(p.mood + 2, 0) }
  const updated = replaceTeam(c, { ...t, players: t.players.map((x, i) => (i === id ? next : x)) })
  return {
    ...updated,
    trained: true,
    news: headline(c, p.name + ' 完成专项训练，能力提升 ' + (next[k] - p[k]) + ' 点。'),
  }
}
export function emergency(c: Career, seed: number) {
  const head = c.staff[0]
  if (c.cameoUsed || !head.pro || (!head.registered && !c.fantasy) || c.plan.tempo !== 2) return
  // A late cramp in a high-tempo game, followed by a rare emergency substitution.
  const rng = random(seed ^ 0x716b)
  if (rng() >= 0.12 || rng() >= 0.04) return
  const p = rookie(810, 0, 58)
  return refresh({
    ...p,
    uid: 'coach-' + head.name,
    age: 39,
    number: 0,
    name: head.name + '（教练）',
    pass: 74,
    three: 61,
    def: 58,
  })
}
export function matchInput(c: Career, game: Result): Input {
  return { ...game, rosters: game.rosters ?? game.clubs.map((id) => c.league[id].players) }
}
function tally(totals: Career['totals'], rows: Stat[], players: Player[]) {
  rows.forEach((s, i) => {
    if (!s.seconds) return
    const p = players[i],
      old = totals[p.uid]
    const line = { ...s, name: p.name, games: 1 + (old?.games ?? 0) }
    if (old) for (const key of Object.keys(s) as (keyof Stat)[]) line[key] += old[key]
    totals[p.uid] = line
  })
}
export function playRound(c: Career, orders: Order[] = []) {
  if (c.life && (!c.life.term || !c.life.years)) throw Error('请先处理到期合同')
  const totals = { ...c.totals }
  const games = nextPairs(c).map((clubs, i) => {
    const plans = clubs.map((id) => (id === c.team ? c.plan : c.league[id].plan)) as Input['plans']
    const seed = (c.seed + Math.imul(c.rounds.length * 32 + i, 2654435761)) >>> 0
    const side = clubs.indexOf(c.team)
    const rosters = clubs.map((id) => c.league[id].players)
    const boosts = clubs.map((id, s) =>
      boost(
        id === c.team ? c.staff : firstStaff(id),
        plans[s],
        rosters[s],
        id === c.team ? c.mascot : id % 5,
        s === 0,
        c.fantasy,
      ),
    )
    const cameo = side >= 0 ? emergency(c, seed) : undefined
    if (cameo) rosters[side] = uniqueNumbers([...rosters[side], cameo])
    const role =
      side >= 0 && c.life
        ? {
            actor: c.hero,
            side,
            extra: clamp(
              Math.round(
                (clubFit(rosters[side][c.hero], c.league[c.team]) - 78) * 1.6 +
                  c.trust * 1.35 +
                  c.life.sync * 0.18 +
                  c.life.energy -
                  12,
              ),
              -24,
              55,
            ),
          }
        : undefined
    const input: Input = {
      role,
      clubs,
      plans,
      seed,
      boosts,
      rosters,
      mascot: clubs[0] === c.team ? c.mascot : clubs[0] % 5,
      orders: side >= 0 ? orders : [],
      cameo: cameo ? side : undefined,
    }
    const match = simulate(input)
    match.box.forEach((rows, s) => tally(totals, rows, rosters[s]))
    const result = { ...input, score: match.score }
    return { result, match, side }
  })
  if (!games.length) throw Error('赛季已结束')
  const focus = games.find((g) => g.side >= 0) ?? games[0]
  // AI rosters only change between seasons. Only the managed roster can change mid-season.
  const round = games.map((g) => (g.side < 0 ? { ...g.result, rosters: undefined } : g.result))
  let career: Career = { ...c, totals, rounds: [...c.rounds, round], trained: false }
  if (focus.side >= 0) {
    const t = c.league[c.team],
      won = winner(focus.result) === c.team
    const staff = c.staff.map((k) => ({ ...k, familiar: Math.min(5, k.familiar + 1) }))
    const { morale } = chemistry(staff, c.plan, t.players)
    const mood =
      morale -
      3 +
      (won ? 3 : -3) +
      (c.fantasy && c.mascot === 0 && focus.side === 0
        ? mascotFit(t.players, c.plan, c.mascot)
          ? 2
          : 1
        : 0)
    const players = t.players.map((p) => ({
      ...p,
      mood: clamp(p.mood + mood + (p.persona === 1 && !won ? -2 : 0), 10),
    }))
    career = { ...replaceTeam(career, { ...t, players }), staff }
    if (focus.result.cameo !== undefined)
      career = {
        ...career,
        cameoUsed: true,
        news: headline(career, staff[0].name + ' 在末节紧急登场。'),
      }
    if (c.hero >= 0) {
      const line = focus.match.box[focus.side][c.hero]
      const { trust, life } = progress(c, line, won, c.rounds.length + 1)
      career.life = life
      const lineup = [...c.plan.lineup],
        slot = lineup.indexOf(c.hero)
      const partner = slot >= 5 ? slot - 5 : slot + 5
      const starter =
        players[c.hero].overall + trust * 0.52 + (clubFit(players[c.hero], t) - 78) * 0.14 >=
        players[lineup[partner]].overall
      if (starter !== slot < 5) {
        ;[lineup[slot], lineup[partner]] = [lineup[partner], lineup[slot]]
        career.news = headline(
          career,
          starter ? '教练决定让你进入首发阵容！' : '教练调整轮换，你将从替补出场。',
        )
      }
      career = { ...career, trust, plan: { ...c.plan, lineup } }
    }
  }
  return { career, ...focus }
}
export function recap(c: Career): History {
  const { champion } = finals(c)
  if (champion === -1) throw Error('尚未决出冠军')
  const { w, l } = standings(c).find((row) => row.id === c.team)!
  const personal = c.hero >= 0 ? c.totals[c.league[c.team].players[c.hero].uid] : undefined
  const eligible = Object.entries(c.totals).filter(
    ([, s]) => s.games >= Math.floor(seasonLength(c) * 0.5),
  )
  const impact = (s: Total) => (s.pts + s.ast * 1.5 + s.reb + s.stl + s.blk - s.tov) / s.games
  eligible.sort((a, b) => impact(b[1]) - impact(a[1]))
  const mvp = eligible[0]?.[1]
  const youths = new Set(
    c.league.flatMap((t) =>
      t.players
        .filter((p) => p.debut === c.season || (c.season === 1 && p.age === 19))
        .map((p) => p.uid),
    ),
  )
  const rookie = eligible.find(([id]) => youths.has(id))?.[1]
  const award = [
    personal && personal === mvp ? 'MVP' : '',
    personal && personal === rookie ? '最佳新秀' : '',
    champion === c.team ? '总冠军' : '',
    personal && personal.pts === Math.max(...Object.values(c.totals).map((t) => t.pts))
      ? '赛季总得分王'
      : '',
    personal && personal.ast === Math.max(...Object.values(c.totals).map((t) => t.ast))
      ? '赛季总助攻王'
      : '',
  ]
    .filter(Boolean)
    .join(' · ')
  return {
    season: c.season,
    mvp: mvp?.name,
    rookie: rookie?.name,
    moves: c.moves,
    table: standings(c).map(({ id, w, l }) => ({ id, w, l })),
    rank: standings(c).findIndex((row) => row.id === c.team) + 1,
    club: c.league[c.team].name,
    champion: c.league[champion].name,
    w,
    l,
    award,
    personal,
  }
}
export function nextSeason(c: Career): Career {
  const summary = recap(c),
    season = c.season + 1
  const league = c.league.map((t) =>
    assess({
      ...t,
      reserves: t.reserves?.filter((p) => p.age < 38).map((p, i) => agePlayer(p, season, t.id * 10 + i)),
      players: uniqueNumbers(
        t.players.map((p, i) => {
          if (t.id === c.team && i === c.hero && c.life)
            p = { ...p, years: Math.max(0, c.life.years - 1) }
          if (t.id === c.team && i === c.hero && p.age >= 38)
            return refresh({ ...p, age: p.age + 1, inside: clamp(p.inside - 2), def: clamp(p.def - 2) })
          return agePlayer(p, season, t.id * 10 + i)
        }),
      ),
    }),
  )
  const staff = c.staff.map((k) =>
    k.years > 1
      ? { ...k, years: k.years - 1 }
      : { ...coach(k.role, k.role % 3, season, c.team), cost: 2 },
  )
  const history = [...c.history, summary]
  const actions = offseason({
    ...c,
    season,
    league,
    history,
    pool: [
      ...market(season),
      ...c.pool
        .filter((p) => p.uid.startsWith('nba') && p.age < 38)
        .map((p, i) => release(agePlayer(p, season, 310 + i))),
    ],
  })
  return {
    ...c,
    staff,
    ...actions,
    released: [],
    picks: league.map((t) => t.id),
    drafted: false,
    dealt: false,
    season,
    life: c.life
      ? offSeason(c.life, c.league[c.team].players[c.hero], summary.champion === summary.club)
      : undefined,
    history,
    rounds: [],
    totals: {},
    seed: (c.seed + 0x45162739) >>> 0,
    trained: false,

    trust: Math.floor(c.trust / 2),
    cameoUsed: false,
    news: [
      'S' + season + ' 开幕。成长与合同已结算，请核对轮换和薪资。',
      ...actions.moves.filter((m) => m.includes(league[c.team].name)).slice(0, 4),
    ],
  }
}

function validPlan(p: Plan) {
  return (
    Array.isArray(p?.lineup) &&
    p.lineup.length === 10 &&
    new Set(p.lineup).size === 10 &&
    p.lineup.every((i) => Number.isInteger(i) && i >= 0 && i < 10) &&
    [p.offense, p.defense, p.tempo].every((n) => [0, 1, 2].includes(n))
  )
}
// Intern exact repeats in game snapshots without rounding boosts or losing replay inputs.
export function encodeCareer(c: Career) {
  const lookup = new Map<string, number>()
  function index(value: unknown) {
    const key = JSON.stringify(value)
    if (!lookup.has(key)) lookup.set(key, lookup.size)
    return lookup.get(key)!
  }
  const rounds = c.rounds.map((round) =>
    round.map((game) => ({
      ...game,
      plans: game.plans.map(index),
      boosts: game.boosts?.map(index),
      rosters: game.rosters?.map((players) => players.map(index)),
    })),
  )
  return JSON.stringify({ ...c, rounds, dictionary: [...lookup.keys()].map((s) => JSON.parse(s)) })
}
export function readCareer(json: string): Career {
  const raw = JSON.parse(json)
  const invalid = () => {
    throw new Error('存档不完整或版本不兼容')
  }
  if (raw?.version === 3 && Array.isArray(raw.dictionary)) {
    const get = (id: number) => raw.dictionary[id]
    for (const round of raw.rounds)
      for (const game of round) {
        game.plans = game.plans.map(get)
        if (game.boosts) game.boosts = game.boosts.map(get)
        if (game.rosters) game.rosters = game.rosters.map((list: number[]) => list.map(get))
      }
    delete raw.dictionary
  }
  const legacy = raw?.version === 1
  if (!legacy && raw?.version !== 2 && raw?.version !== 3) invalid()
  const c: Career = legacy
    ? { ...createCareer(raw.manager, raw.team, raw.seed), plan: raw.plan, rounds: raw.rounds }
    : raw.version === 2
      ? {
          ...raw,
          version: 3,
          picks: raw.league.map((t: Team) => t.id),
          field: 4,
          moves: [],
          dealt: false,
          drafted: false,
        }
      : raw
  if (raw.version === 2 && c.hero >= 0) c.life = { ...newLife(), locked: true }
  if ((c.hero >= 0 && (!c.life || !validateLife(c.life))) || (c.hero < 0 && c.life)) invalid()
  const validPlayer = (p: Player) =>
    typeof p.uid === 'string' &&
    typeof p.name === 'string' &&
    positions.includes(p.pos) &&
    p.age >= 16 &&
    p.salary >= 0 &&
    [p.age, p.salary, p.mood, p.overall].every(Number.isFinite) &&
    skills.every((k) => Number.isFinite(p[k])) &&
    Number.isInteger(p.number) &&
    p.number >= 0 &&
    p.number <= 99
  if (
    typeof c.manager !== 'string' ||
    !c.manager.trim() ||
    !Number.isInteger(c.seed) ||
    !Number.isInteger(c.team) ||
    !c.league?.[c.team] ||
    !validPlan(c.plan) ||
    !Array.isArray(c.league) ||
    c.league.length < 4 ||
    c.league.length > 31 ||
    !Array.isArray(c.rounds) ||
    !Array.isArray(c.picks) ||
    c.picks.length !== c.league.length ||
    c.picks.some((n) => !Number.isInteger(n) || n < -1 || n >= c.league.length) ||
    ![4, 8, 16].includes(c.field) ||
    c.field > c.league.length ||
    !Array.isArray(c.moves) ||
    c.rounds.length > finalsStart(c) + 3 ||
    !Array.isArray(c.staff) ||
    c.staff.length !== 5 ||
    !c.staff.every((a, i) => a?.role === i && typeof a.name === 'string' && Number.isFinite(a.level)) ||
    !Number.isInteger(c.season) ||
    c.season < 1 ||
    !Array.isArray(c.history) ||
    !c.history.every(
      (h) =>
        typeof h.champion === 'string' &&
        (!h.moves || Array.isArray(h.moves)) &&
        (!h.table || Array.isArray(h.table)),
    ) ||
    (c.released && !Array.isArray(c.released)) ||
    !c.moves.every((m) => typeof m === 'string') ||
    !Array.isArray(c.news) ||
    !c.news.every((m) => typeof m === 'string') ||
    !Array.isArray(c.pool) ||
    !c.pool.every(validPlayer) ||
    !c.totals ||
    !Number.isInteger(c.hero) ||
    c.hero < -1 ||
    c.hero >= 10 ||
    !c.league.every(
      (t, i) =>
        t.id === i &&
        typeof t.name === 'string' &&
        typeof t.en === 'string' &&
        (!t.code || typeof t.code === 'string') &&
        validPlan(t.plan) &&
        t.players.length === 10 &&
        t.players.every(validPlayer) &&
        (!t.reserves || (Array.isArray(t.reserves) && t.reserves.every(validPlayer))),
    )
  )
    invalid()
  const members = c.league.flatMap((t) => [...t.players, ...(t.reserves ?? [])]).concat(c.pool)
  if (new Set(members.map((p) => p.uid)).size !== members.length) invalid()
  const check = { ...c, rounds: [] as Result[][] }
  for (const round of c.rounds) {
    const pairs = nextPairs(check)
    if (!Array.isArray(round) || !pairs.length || round.length !== pairs.length) invalid()
    round.forEach((game, i) => {
      if (
        !Number.isInteger(game.seed) ||
        game.plans.length !== 2 ||
        !game.plans.every(validPlan) ||
        JSON.stringify(game.clubs) !== JSON.stringify(pairs[i]) ||
        game.score.length !== 2 ||
        !game.score.every((n) => Number.isInteger(n) && n >= 0) ||
        game.score[0] === game.score[1] ||
        (game.rosters &&
          (game.rosters.length !== 2 ||
            game.rosters.some(
              (ps, s) => ps.length !== (game.cameo === s ? 11 : 10) || !ps.every(validPlayer),
            ))) ||
        (game.boosts &&
          (!Array.isArray(game.boosts) ||
            game.boosts.length !== 2 ||
            game.boosts.some(
              (b) => ![b?.attack, b?.defense, b?.fitness, b?.reb].every(Number.isFinite),
            ))) ||
        (game.cameo !== undefined && (!game.rosters || ![0, 1].includes(game.cameo))) ||
        game.orders?.some((o) => ![0, 1].includes(o.side) || (o.plan && !validPlan(o.plan)))
      )
        invalid()
      if (legacy) {
        if (game.clubs.includes(c.team)) game.rosters = game.clubs.map((id) => teams[id].players)
        const match = simulate(game)
        if (String(match.score) !== String(game.score)) invalid()
        match.box.forEach((rows, s) => tally(c.totals, rows, c.league[game.clubs[s]].players))
      }
    })
    check.rounds.push(round)
  }
  return c
}
