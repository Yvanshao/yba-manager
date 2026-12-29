import { teams, type Plan } from './league.ts'
import { simulate, type Pair, type Input } from './match.ts'
export type Result = Input & { score: Pair }
export type Career = {
  version: 1
  manager: string
  team: number
  seed: number
  plan: Plan
  rounds: Result[][]
}
export const regular = 14
export function createCareer(manager: string, team: number, seed: number): Career {
  return { version: 1, manager, team, seed, plan: structuredClone(teams[team].plan), rounds: [] }
}
export function schedule() {
  const ring = teams.map((t) => t.id)
  const first = Array.from({ length: 7 }, (_, r) => {
    const pairs: Pair[] = Array.from({ length: 4 }, (_, i) =>
      (r + i) % 2 === 0 ? [ring[i], ring[7 - i]] : [ring[7 - i], ring[i]],
    )
    ring.splice(1, 0, ring.pop()!)
    return pairs
  })
  return first.concat(first.map((round) => round.map(([a, b]): Pair => [b, a])))
}
export const fixtures = schedule()
export function winner(game: Result) {
  return game.clubs[game.score[0] > game.score[1] ? 0 : 1]
}
export function standings(c: Career) {
  const table = teams.map((t) => ({ id: t.id, w: 0, l: 0, diff: 0, pf: 0 }))
  for (const round of c.rounds.slice(0, regular)) {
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
  }
  return table.sort((a, b) => b.w - a.w || b.diff - a.diff || b.pf - a.pf || a.id - b.id)
}
export const stage = (round: number) =>
  round < regular
    ? '常规赛 · 第 ' + (round + 1) + ' 轮'
    : round === regular
      ? '半决赛'
      : '总决赛 · G' + (round - regular)
export function finals(c: Career) {
  const wins = teams.map(() => 0)
  for (const [game] of c.rounds.slice(regular + 1)) wins[winner(game)]++
  return { wins, champion: wins.indexOf(2) }
}
export function nextPairs(c: Career): Pair[] {
  const r = c.rounds.length
  if (r < regular) return fixtures[r]
  const rank = standings(c).map((row) => row.id)
  if (r === regular)
    return [
      [rank[0], rank[3]],
      [rank[1], rank[2]],
    ]
  if (finals(c).champion >= 0) return []
  const [a, b] = c.rounds[regular].map(winner).sort((a, b) => rank.indexOf(a) - rank.indexOf(b))
  return r === regular + 2 ? [[b, a]] : [[a, b]]
}
export function playRound(c: Career) {
  const games = nextPairs(c).map((clubs, i) => {
    const plans = clubs.map((id) => (id === c.team ? c.plan : teams[id].plan)) as Input['plans']
    const input = { clubs, plans, seed: (c.seed + Math.imul(c.rounds.length * 4 + i, 2654435761)) >>> 0 }
    const match = simulate(input)
    return { result: { ...input, score: match.score }, match }
  })
  if (!games.length) throw new Error('赛季已结束')
  const focus = games.find((g) => g.result.clubs.includes(c.team)) ?? games[0]
  return { career: { ...c, rounds: [...c.rounds, games.map((g) => g.result)] }, ...focus }
}

function validPlan(p: Plan) {
  return (
    Array.isArray(p.lineup) &&
    p.lineup.length === 10 &&
    new Set(p.lineup).size === 10 &&
    p.lineup.every((i) => Number.isInteger(i) && i >= 0 && i < 10) &&
    [p.offense, p.defense, p.tempo].every((n) => [0, 1, 2].includes(n))
  )
}
export function readCareer(json: string): Career {
  const c: Career = JSON.parse(json)
  const invalid = () => {
    throw new Error('存档不完整或版本不兼容')
  }
  if (
    c?.version !== 1 ||
    typeof c.manager !== 'string' ||
    !c.manager.trim() ||
    !Number.isInteger(c.seed) ||
    !Number.isInteger(c.team) ||
    !teams[c.team] ||
    !validPlan(c.plan) ||
    !Array.isArray(c.rounds) ||
    c.rounds.length > 18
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
        game.score[0] === game.score[1]
      )
        invalid()
    })
    check.rounds.push(round)
  }
  return c
}
