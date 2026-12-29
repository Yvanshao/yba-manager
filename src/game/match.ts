import { random, teams, type Plan, type Player } from './league.ts'
export type Side = 0 | 1
export type Pair = [number, number]
export type Input = { clubs: Pair; plans: [Plan, Plan]; seed: number }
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
function rotation(plan: Plan, q: number, remaining: number) {
  return plan.lineup.slice(0, 5).map((starter, i) => {
    const restStart = 60 + ((i * 97 + q * 73) % 330)
    return q <= 4 && remaining > restStart && remaining <= restStart + 165 ? plan.lineup[i + 5] : starter
  })
}
export function simulate({ clubs, plans, seed }: Input) {
  const rng = random(seed)
  const rosters = clubs.map((id) => teams[id].players)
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
      const attack = plans[side],
        defense = plans[other]
      const units: [number[], number[]] = [rotation(plans[0], q, clock), rotation(plans[1], q, clock)]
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
      const value = rng() < [0.36, 0.64, 0.16][attack.offense] ? 3 : 2
      const skill = value === 3 ? 'three' : 'inside'
      const shooter = select(a, (i) => Math.pow(players[i][skill] / 80, 5))
      const passer = select(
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
      }
      const outOfPosition = player.pos !== players[a.indexOf(shooter)].pos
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
        const chance =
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
          else event.passer = -1
        } else {
          if (roll > 1 - ((value === 2 ? 0.062 : 0.016) * defender.def) / 80) {
            event.action = 'block'
            stop.blk++
          }
          const margin = a.reduce((n, i, k) => n + players[i].reb - opponents[d[k]].reb, 0) / 5
          event.retained = rng() < 0.22 + margin * 0.006
          const rebound = event.retained
            ? select(a, (i) => players[i].reb ** 5)
            : select(d, (i) => opponents[i].reb ** 5)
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
export function describe(e: Event, clubs: Pair) {
  const attack = teams[clubs[e.side]].players,
    def = teams[clubs[1 - e.side]].players
  const name = attack[e.shooter].name
  const shot = e.value === 3 ? '三分远投' : '突破上篮'
  if (e.action === 'steal') return def[e.guard].name + ' 抢断了 ' + name + ' 的运球'
  if (e.action === 'score')
    return (e.passer >= 0 ? attack[e.passer].name + ' 助攻，' : '') + name + ' ' + shot + '命中！'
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
