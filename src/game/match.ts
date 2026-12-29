import { random, teams, type Plan, type Player } from './league.ts'
export type Side = 0 | 1
export type Pair = [number, number]
import type { Boost } from './people.ts'
export type Order = {
  at: number
  side: Side
  plan?: Plan
  manual?: boolean
  actor?: number
  choice?: 'drive' | 'dish' | 'shoot'
}
export type Input = {
  clubs: Pair
  plans: [Plan, Plan]
  seed: number
  rosters?: Player[][]
  boosts?: Boost[]
  orders?: Order[]
  cameo?: number
  mascot?: number
  role?: { actor: number; side: number; extra: number }
}

export type Event = {
  q: number
  clock: number
  side: Side
  units: [number[], number[]]
  shooter: number
  passer: number
  guard: number
  rebound: number
  action: 'steal' | 'miss' | 'block' | 'score'
  value: 2 | 3
  score: Pair
  lane: number
  retained: boolean
  finish: '扣篮' | '突破上篮' | '三分远投'
  screen: number
  call?: Order['choice']
  sub?: string
}
const stat = () => ({
  pts: 0,
  reb: 0,
  ast: 0,
  stl: 0,
  blk: 0,
  fg: 0,
  fga: 0,
  tpm: 0,
  tpa: 0,
  tov: 0,
  seconds: 0,
})
export type Stat = ReturnType<typeof stat>
function rotation(plan: Plan, q: number, remaining: number, role?: Input['role']) {
  return plan.lineup.slice(0, 5).map((starter, i) => {
    const restStart = 60 + ((i * 97 + q * 73) % 330)
    const backup = plan.lineup[i + 5]
    const rest = 165 + (role?.actor === starter ? -role.extra : role?.actor === backup ? role.extra : 0)
    return q <= 4 && remaining > restStart && remaining <= restStart + rest ? backup : starter
  })
}
export function simulate(input: Input) {
  const { clubs, seed, orders = [], boosts } = input
  const plans = [...input.plans]
  const manual = [-1, -1]
  let pending: Order | undefined
  const rng = random(seed)
  const rosters = input.rosters ?? clubs.map((id) => teams[id].players)
  const box = rosters.map((team) => team.map(stat))
  const score: Pair = [0, 0],
    events: Event[] = [],
    periods: Pair[] = []
  const select = (unit: number[], weight: (id: number) => number) => {
    const weights = unit.map(weight)
    let roll = rng() * weights.reduce((a, b) => a + b)
    return unit.find((_, i) => (roll -= weights[i]) < 0) ?? unit[0]
  }
  let side: Side = rng() < 0.5 ? 0 : 1
  for (let q = 1; q <= 4 || score[0] === score[1]; q++) {
    const points: Pair = [0, 0]
    let clock = q <= 4 ? 600 : 180
    const first = side
    while (clock > 0) {
      const other = side === 0 ? 1 : 0
      for (const order of orders)
        if (order.at === events.length) {
          if (order.plan) plans[order.side] = order.plan
          if (order.manual) manual[order.side] = q
          if (order.choice) pending = order
        }
      const attack = plans[side],
        defense = plans[other]
      const units: [number[], number[]] = [
        rotation(plans[0], q, clock, input.role?.side === 0 ? input.role : undefined),
        rotation(plans[1], q, clock, input.role?.side === 1 ? input.role : undefined),
      ]
      for (const s of [0, 1]) {
        if (manual[s] === q) units[s] = plans[s].lineup.slice(0, 5)
        if (input.cameo === s && q === 4 && clock <= 360 && clock > 294) units[s][0] = 10
      }
      const a = units[side],
        d = units[other]
      const players = rosters[side],
        opponents = rosters[other]
      const mean = (group: Player[], ids: number[], key: 'pass' | 'def') =>
        ids.reduce((n, i) => n + group[i][key], 0) / 5
      const playmaking = mean(players, a, 'pass'),
        pressure = mean(opponents, d, 'def')
      const pace = attack.tempo - 1
      const duration = Math.min(clock, 12 + Math.floor(rng() * 10) - pace * 3)
      units.forEach((ids, s) => ids.forEach((i) => (box[s][i].seconds += duration)))
      clock -= duration
      const call =
        pending?.side === side && pending.actor !== undefined && a.includes(pending.actor)
          ? pending
          : undefined
      if (call) pending = undefined
      const value =
        call?.choice === 'shoot'
          ? 3
          : call?.choice === 'drive'
            ? 2
            : rng() < [0.36, 0.64, 0.16][attack.offense]
              ? 3
              : 2
      const skill = value === 3 ? 'three' : 'inside'
      const shooter =
        call && call.choice !== 'dish'
          ? call.actor!
          : select(
              a.filter((i) => i !== call?.actor),
              (i) =>
                Math.pow(players[i][skill] / 80, 5) *
                (input.role?.side === side && input.role.actor === i ? 1 + input.role.extra * 0.004 : 1),
            )
      const passer =
        call?.choice === 'dish'
          ? call.actor!
          : select(
              a.filter((i) => i !== shooter),
              (i) => players[i].pass ** 3,
            )
      const guard = d[a.indexOf(shooter)]
      const player = players[shooter],
        defender = opponents[guard]
      const line = box[side][shooter],
        stop = box[other][guard]
      const event: Event = {
        q,
        clock,
        side,
        units,
        shooter,
        passer,
        guard,
        rebound: -1,
        action: 'miss',
        value,
        score: [0, 0],
        lane: rng(),
        retained: false,
        finish: value === 3 ? '三分远投' : '突破上篮',
        screen: -1,
        call: call?.choice,
      }
      if (value === 2 && player.inside >= 77 && event.lane > 0.62) event.finish = '扣篮'
      if (event.lane < 0.35) event.screen = a.find((i) => i !== shooter && i !== passer) ?? -1
      if (
        units.some((unit) => unit.includes(10)) &&
        !events.at(-1)?.units.some((unit) => unit.includes(10))
      ) {
        event.sub = rosters[input.cameo!][10].name + ' 临危登场！末节后卫抽筋，紧急调整轮换。'
      }
      const outOfPosition =
        player.pos !==
        (boosts ? ['PG', 'SG', 'SF', 'PF', 'C'][a.indexOf(shooter)] : players[a.indexOf(shooter)].pos)
      if (rng() < 0.115 + (pressure - playmaking) * 0.002 + pace * 0.009) {
        event.action = 'steal'
        line.tov++
        stop.stl++
      } else {
        line.fga++
        if (value === 3) line.tpa++
        const coverage =
          defense.defense === 0 ? 0 : (defense.defense === 1) === (value === 3) ? -0.067 : 0.041
        const quality =
          (player[skill] - 80) * 0.006 +
          (playmaking - 77) * 0.0025 -
          (defender.def - 80) * 0.0035 -
          (pressure - 80) * 0.002
        const fatigue = boosts
          ? (Math.max(0, line.seconds - 800) / 900) * (1 - boosts[side].fitness * 0.65) * 0.019
          : 0
        const system = boosts
          ? boosts[side].attack -
            boosts[other].defense -
            fatigue +
            (call?.choice === 'dish' ? (players[passer].pass - 70) * 0.0015 : 0)
          : 0
        const signature =
          (player.signature === (value === 3 ? 1 : 0) ? 0.013 : 0) +
          (players[passer]?.signature === 2 ? 0.009 : 0) -
          (defender.signature === 3 ? 0.012 : 0)
        const chance =
          system +
          signature +
          (value === 3 ? 0.37 : 0.565) +
          quality +
          coverage +
          (side === 0 ? 0.012 : 0) -
          (outOfPosition ? 0.045 : 0) +
          pace * (playmaking - 78) * 0.001
        const roll = rng()
        if (roll < Math.min(0.84, Math.max(0.16, chance))) {
          event.action = 'score'
          score[side] += value
          points[side] += value
          line.pts += value
          line.fg++
          if (value === 3) line.tpm++
          if (rng() < 0.64 + (players[passer].pass - 78) * 0.006) box[side][passer].ast++
          else if (!call || call.choice !== 'dish') event.passer = -1
          else box[side][passer].ast++
        } else {
          if (roll > 1 - ((value === 2 ? 0.062 : 0.016) * defender.def) / 80) {
            event.action = 'block'
            stop.blk++
          }
          const margin =
            (boosts ? boosts[side].reb - boosts[other].reb : 0) +
            a.reduce((n, i, k) => n + players[i].reb - opponents[d[k]].reb, 0) / 5
          event.retained = rng() < 0.22 + margin * 0.006
          const rebound = event.retained
            ? select(a, (i) => (players[i].reb + (players[i].signature === 4 ? 3 : 0)) ** 5)
            : select(d, (i) => (opponents[i].reb + (opponents[i].signature === 4 ? 3 : 0)) ** 5)
          box[event.retained ? side : other][rebound].reb++
          event.rebound = rebound
        }
      }
      event.score = [...score]
      events.push(event)
      if (!event.retained) side = other
    }
    periods.push(points)
    side = (1 - first) as Side
  }
  return { events, score, box, periods }
}
export type Match = ReturnType<typeof simulate>
export function describe(e: Event, clubs: Pair, rosters?: Player[][]) {
  const attack = rosters?.[e.side] ?? teams[clubs[e.side]].players,
    def = rosters?.[1 - e.side] ?? teams[clubs[1 - e.side]].players
  const name = attack[e.shooter].name
  const shot = e.finish
  if (e.action === 'steal') return def[e.guard].name + ' 抢断了 ' + name + ' 的运球'
  if (e.action === 'score')
    return (
      (e.screen >= 0 ? attack[e.screen].name + ' 掩护，' : '') +
      (e.passer >= 0 ? attack[e.passer].name + ' 助攻，' : '') +
      name +
      ' ' +
      shot +
      (shot === '扣篮' ? '得手！' : '命中！')
    )
  return (
    name +
    ' ' +
    shot +
    (e.action === 'block' ? '被 ' + def[e.guard].name + ' 封盖' : '未中') +
    '，' +
    (e.retained ? attack : def)[e.rebound].name +
    (e.retained ? ' 抢下前场篮板' : ' 收下篮板')
  )
}
