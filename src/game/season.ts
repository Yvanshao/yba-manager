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
import { teams, random, skills, clamp, type Plan, type Team, type Player } from './league.ts'
import { simulate, type Pair, type Input, type Order, type Stat } from './match.ts'

export type Result = Input & { score: Pair }
export type Total = Stat & { games: number; name: string }
export type History = {
  season: number
  champion: string
  w: number
  l: number
  award: string
  personal?: Total
}
export type Career = {
  version: 2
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
    version: 2,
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
export const stage = (round: number, n = regular) =>
  round < n ? '常规赛 · 第 ' + (round + 1) + ' 轮' : round === n ? '半决赛' : '总决赛 · G' + (round - n)
export function finals(c: Career) {
  const wins = c.league.map(() => 0)
  for (const [game] of c.rounds.slice(seasonLength(c) + 1)) wins[winner(game)]++
  return { wins, champion: wins.indexOf(2) }
}
export function nextPairs(c: Career): Pair[] {
  const r = c.rounds.length,
    n = seasonLength(c)
  if (r < n) return schedule(c.league.length)[r]
  const rank = standings(c).map((row) => row.id)
  if (r === n)
    return [
      [rank[0], rank[3]],
      [rank[1], rank[2]],
    ]
  if (finals(c).champion >= 0) return []
  const [a, b] = c.rounds[n].map(winner).sort((a, b) => rank.indexOf(a) - rank.indexOf(b))
  return r === n + 2 ? [[b, a]] : [[a, b]]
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
  if (!p || c.hero >= 0 || team.players[id]?.pos !== p.pos) throw Error('只能替换同位置球员')
  const players = [...team.players]
  const old = players[id]
  players[id] = p
  const t = { ...team, players: uniqueNumbers(players) }
  if (payroll(t) > cap && payroll(t) >= payroll(team)) throw Error('超出工资帽')
  return {
    ...replaceTeam(c, t),
    pool: c.pool.filter((a) => a !== p),
    news: headline(c, '签下 ' + p.name + '，' + old.name + ' 离队。'),
  }
}
export function train(c: Career, id: number, index: number) {
  if (c.trained || !nextPairs(c).length || (c.hero >= 0 && id !== c.hero))
    throw Error('本轮没有训练机会')
  const t = c.league[c.team],
    p = t.players[id],
    k = skills[index]
  if (!p || !k || p[k] >= 99) throw Error('请选择未满级的项目')
  const { growth } = chemistry(c.staff, c.plan, t.players)
  const threshold = clamp(
    0.02 +
      talent(p) * 0.03 +
      growth * 0.57 +
      (26 - p.age) * 0.02 +
      (p.persona === c.staff[3].trait ? 0.1 : 0),
    0.04,
    0.85,
  )
  const gain = random(c.seed + c.rounds.length * 13267 + id)() < threshold ? 2 : 1
  const next = { ...p, [k]: clamp(p[k] + gain), mood: clamp(p.mood + 2, 0) }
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
    const input: Input = {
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
      const trust = clamp(c.trust + (line.pts + line.ast * 2 + line.reb >= 7 ? 3 : 1), 0, 25)
      const lineup = [...c.plan.lineup],
        slot = lineup.indexOf(c.hero)
      const partner = slot >= 5 ? slot - 5 : slot + 5
      const starter = players[c.hero].overall + trust * 0.6 >= players[lineup[partner]].overall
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
  const award = [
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
  return { season: c.season, champion: c.league[champion].name, w, l, award, personal }
}
export function nextSeason(c: Career): Career {
  const summary = recap(c),
    season = c.season + 1
  const league = c.league.map((t) =>
    assess({
      ...t,
      players: uniqueNumbers(
        t.players.map((p, i) => {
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
  return {
    ...c,
    staff,
    league,
    season,
    history: [...c.history, summary],
    rounds: [],
    totals: {},
    seed: (c.seed + 0x45162739) >>> 0,
    trained: false,
    pool: market(season),
    trust: Math.floor(c.trust / 2),
    cameoUsed: false,
    news: ['S' + season + ' 开幕。球员完成休赛期成长与年龄调整，到期教练由临时教练接任。'],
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
export function readCareer(json: string): Career {
  const raw = JSON.parse(json)
  const invalid = () => {
    throw new Error('存档不完整或版本不兼容')
  }
  const legacy = raw?.version === 1
  if (!legacy && raw?.version !== 2) invalid()
  const c: Career = legacy
    ? { ...createCareer(raw.manager, raw.team, raw.seed), plan: raw.plan, rounds: raw.rounds }
    : raw
  const validPlayer = (p: Player) =>
    typeof p.uid === 'string' &&
    typeof p.name === 'string' &&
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
    c.rounds.length > seasonLength(c) + 4 ||
    !Array.isArray(c.staff) ||
    c.staff.length !== 5 ||
    !Array.isArray(c.history) ||
    !Array.isArray(c.news) ||
    !Array.isArray(c.pool) ||
    !c.totals ||
    !Number.isInteger(c.hero) ||
    c.hero < -1 ||
    c.hero >= 10 ||
    !c.league.every(
      (t, i) =>
        t.id === i && validPlan(t.plan) && t.players.length === 10 && t.players.every(validPlayer),
    )
  )
    invalid()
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
        game.orders?.some((o) => o.plan && !validPlan(o.plan))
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
