import { teams, skills, positions, best, clamp, random, type Team, type Player } from './league.ts'
import { assess, fit, refresh, rookie, cap, payroll, uniqueNumbers } from './people.ts'
import type { Career } from './season.ts'

const cities = [
  ['南川隼翼', 'River Hawks', '#72f2e0', 2, 1, 0, 2],
  ['苍岭巨岩', 'Stone Giants', '#fd9881', 1, 2, 2, 0],
  ['银沙巡游', 'Silver Rovers', '#acafff', 0, 0, 1, 1],
  ['衡州飞火', 'Skyfire', '#ff7454', 4, 1, 1, 2],
  ['月谷群星', 'Lunar Stars', '#f2a9fa', 3, 0, 0, 1],
  ['风城卫队', 'Wind Guard', '#77afff', 1, 0, 1, 0],
  ['雾都白鹭', 'Mist Egrets', '#b5f1ff', 2, 0, 2, 2],
  ['铁港战锤', 'Iron Hammers', '#ffb462', 4, 2, 0, 1],
  ['西原野马', 'Wild Mustangs', '#ffc17c', 0, 2, 2, 2],
  ['镜湖霜刃', 'Lake Blades', '#81d8ff', 2, 1, 0, 1],
  ['远山雪豹', 'Summit Cats', '#efecfe', 3, 0, 0, 2],
  ['珠湾海帆', 'Pearl Sails', '#55d7c7', 4, 1, 1, 1],
  ['金陵金羽', 'Golden Wings', '#ffe274', 1, 0, 2, 0],
  ['江城飞桥', 'Sky Bridges', '#fd909c', 3, 1, 2, 2],
  ['岩湾灯塔', 'Lighthouse', '#7be0f7', 0, 2, 0, 1],
  ['涌泉青龙', 'Jade Dragons', '#5be993', 2, 0, 1, 2],
  ['枫都赤狐', 'Maple Foxes', '#ff683c', 4, 1, 1, 1],
  ['东洲雄狮', 'East Lions', '#f1974b', 1, 2, 2, 0],
  ['海棠流光', 'Light Trails', '#ffa6ce', 0, 1, 2, 1],
  ['岚山云骑', 'Cloud Riders', '#a5beff', 3, 0, 0, 1],
  ['丰城雷鼓', 'Storm Drums', '#e7e157', 4, 2, 1, 2],
  ['大漠天鹰', 'Desert Eagles', '#dfb384', 2, 1, 0, 2],
] as const
const cultures = ['青年重建', '防守争冠', '跑轰提速', '球星驱动', '团队传导']
export function identity(t: Team) {
  const type = t.strategy ?? (t.id >= 8 ? (cities[t.id - 8]?.[3] ?? 0) : [2, 1, 3, 4, 0, 0, 1, 4][t.id])
  const market = 1 + ((7 * t.id + 3) % 5)
  return {
    culture: cultures[type],
    type,
    market,
    region: t.conference ?? (t.id % 2 ? '西区' : '东区'),
    goal: ['发展新秀', '争夺总冠', '冲进季后赛', '打造核心', '稳定争胜'][type],
    crowd: Math.min(99, 61 + market * 5 + ((t.id * 3) % 12)),
  }
}
export function world(count = 16) {
  if (![8, 16, 30].includes(count)) throw Error('不支持的联盟规模')
  const result = teams.map(assess)
  const names = new Set(teams.flatMap((t) => t.players.map((p) => p.name)))
  cities.slice(0, count - 8).forEach(([name, en, color, type, offense, defense, tempo], j) => {
    const id = j + 8,
      base = teams[j % 8]
    const players = Array.from({ length: 10 }, (_, i) => {
      const p = rookie(
        600 + i + j * 10,
        i % 5,
        (i < 5 ? 80 : 69) + (type === 0 ? -2 : 0) + (type === 3 && i === j % 5 ? 5 : 0),
      )
      if (names.has(p.name)) p.name += '然'
      names.add(p.name)
      p.uid = 'club' + id + '-' + i
      p.age = type === 0 ? 19 + ((i + j) % 5) : 21 + ((3 * i + j) % 12)
      for (const k of skills)
        p[k] = clamp(
          p[k] +
            (k === ['pass', 'def', 'inside', 'three', 'pass'][type] ? 3 : 0) +
            ((offense === 1 && k === 'three') || (offense === 2 && k === 'inside') ? 2 : 0),
        )
      p.style = best(p)
      p.salary = i < 5 ? 13 + ((i + j) % 4) : 5 + ((j + i) % 3)
      return p
    })
    result.push(
      assess({
        ...base,
        id,
        name,
        en,
        color,
        style: cultures[type],
        arena: name.slice(0, 2) + ' 主场',
        badge: id,
        kit: j % 3,
        shade: ['#215f61', '#9c4230', '#4c60a0', '#933345', '#543591'][type],
        players,
        plan: { ...base.plan, offense, defense, tempo },
      }),
    )
  })
  return structuredClone(result)
}
export function playoffSize(size: number) {
  return size >= 28 ? 16 : size >= 16 ? 8 : 4
}
export function replace(t: Team, i: number, p: Player) {
  const players = [...t.players]
  players[i] = p
  return assess({ ...t, players: uniqueNumbers(players) })
}
export function need(team: Team) {
  const strength = skills.map((k) => team.players.reduce((n, p) => n + p[k], 0) / team.players.length)
  return strength.indexOf(Math.min(...strength))
}

export const yearsLeft = (p: Player) => p.years ?? 2
export const asking = (p: Player) =>
  clamp(Math.round((p.overall - 65) * 0.93 + (p.age < 26 ? 1 : 0) - (p.age >= 33 ? 2 : 0)), 3, 30)

// Value belongs to a specific front office. No access to hidden potential.
export function value(p: Player, team: Team) {
  const { type } = identity(team)
  const youth = Math.max(0, 28 - p.age),
    decline = Math.max(0, p.age - 31)
  const potential = Math.max(0, ['C', 'B', 'A', 'S'].indexOf(p.potential))
  const growth =
    (type === 0 ? 0.63 : 0.23) * youth + potential * (type === 0 ? 1.5 : 0.7) - decline * 0.38
  const style = [
    0,
    (p.def - 75) * 0.24,
    (p.three + p.pass - 150) * 0.13,
    Math.max(0, p.overall - 79) * 0.6,
    (p.pass - 75) * 0.24,
  ][type]
  const system = (fit(p, team.plan, positions.indexOf(p.pos)) - 75) * 0.18
  const weakness = (p[skills[need(team)]] - 75) * 0.14
  const contract =
    (asking(p) - p.salary) * (0.22 + 0.06 * yearsLeft(p)) +
    (yearsLeft(p) - 2) * (p.age < 30 ? 0.7 : -0.4)
  const rental = p.age >= 38 ? (type === 0 ? 12 : 6) : 0
  return p.overall + growth + style + system + weakness + contract - rental
}

const log = (c: Career, line: string): Career => ({
  ...c,
  moves: [...c.moves, line],
  news: [line, ...c.news].slice(0, 6),
})
const hasSpace = (team: Team, out: Player, p: Player) => payroll(team) - out.salary + p.salary <= cap
export function canReplace(t: Team, out: Player, p: Player) {
  return (
    p.pos === out.pos ||
    (t.players.filter((a) => a.pos === out.pos).length > 1 &&
      t.players.filter((a) => a.pos === p.pos).length < 3)
  )
}
export function pickNumber(c: Career, origin: number) {
  const table = c.history.at(-1)?.table
  const order =
    table?.map((row) => row.id) ??
    c.league
      .map((t) => ({ id: t.id, rank: random(c.seed ^ Math.imul(t.id + 1, 0x9e3779b9))() }))
      .sort((a, b) => b.rank - a.rank)
      .map((t) => t.id)
  return order.length - order.indexOf(origin)
}
const pickPrice = (c: Career, origin: number, t: Team) =>
  (4 + 5 * (1 - pickNumber(c, origin) / c.league.length)) * (identity(t).type === 0 ? 1.25 : 1)

export type Terms = 'straight' | 'give' | 'take'
export function quote(c: Career, slot: number, club: number, index: number, terms: Terms = 'straight') {
  const own = c.league[c.team],
    other = c.league[club],
    out = own.players[slot],
    p = other.players[index]
  const delta = value(out, other) - value(p, other)
  const give = pickPrice(c, c.team, other)
  const take = pickPrice(c, club, other)
  const margin = delta + (terms === 'give' ? give : terms === 'take' ? -take : 0)
  const cost = payroll(own) - out.salary + p.salary
  const theirCost = payroll(other) - p.salary + out.salary
  const reason =
    c.hero >= 0 || c.rounds.length
      ? '仅限季前经理操作'
      : c.dealt
        ? '本季交易已完成'
        : club === c.team
          ? '不能与本队交易'
          : !canReplace(own, out, p) || !canReplace(other, p, out)
            ? '交易后每个位置需保留 1 至 3 人'
            : cost > cap
              ? '本队将超帽 ' + (cost - cap) + ' M'
              : theirCost > cap
                ? '对方将超帽 ' + (theirCost - cap) + ' M'
                : terms === 'give' && c.picks[c.team] !== c.team
                  ? '本队首轮签已使用'
                  : terms === 'take' && c.picks[club] !== club
                    ? '对方首轮签不可用'
                    : margin < -0.5
                      ? '对方认为回报不足'
                      : ''
  const counter: Terms | undefined =
    reason === '对方认为回报不足'
      ? terms === 'take' && delta >= -0.5
        ? 'straight'
        : terms !== 'give' && delta + give >= -0.5 && c.picks[c.team] === c.team
          ? 'give'
          : undefined
      : undefined
  const gain = value(p, { ...own, plan: c.plan }) - value(out, { ...own, plan: c.plan })
  return { club, index, p, cost, theirCost, reason, counter, margin, gain, terms }
}
export function offers(c: Career, slot: number) {
  if (c.hero >= 0 || c.rounds.length || c.dealt) return []
  return c.league
    .flatMap((t) =>
      t.id === c.team
        ? []
        : t.players.flatMap((_, i) => {
            const bid = quote(c, slot, t.id, i)
            if (bid.reason) return []
            const withPick = quote(c, slot, t.id, i, 'take')
            return withPick.reason ? [bid] : [withPick]
          }),
    )
    .sort((a, b) => b.gain + (b.terms === 'take' ? 6 : 0) - a.gain - (a.terms === 'take' ? 6 : 0))
}
export function exchange(c: Career, slot: number, uid: string, terms: Terms = 'straight'): Career {
  const own = c.league[c.team],
    out = own.players[slot],
    other = c.league.find((t) => t.players.some((p) => p.uid === uid))
  if (!other || !out || !['straight', 'take', 'give'].includes(terms)) throw Error('无效报价')
  const { reason, p, index } = quote(
    c,
    slot,
    other.id,
    other.players.findIndex((x) => x.uid === uid),
    terms,
  )
  if (reason) throw Error(reason)
  const picks = [...c.picks]
  if (terms === 'give') picks[c.team] = other.id
  if (terms === 'take') picks[other.id] = c.team
  const league = c.league.map((t) =>
    t === own ? replace(t, slot, p) : t === other ? reorder(replace(t, index, out)) : t,
  )
  const line =
    own.name +
    ' 送出 ' +
    out.name +
    (terms === 'give' ? ' 与首轮签' : '') +
    '，从 ' +
    other.name +
    ' 得到 ' +
    p.name +
    (terms === 'take' ? ' 与首轮签' : '')
  return log({ ...c, league, picks, dealt: true }, line)
}

// Each pick carries five mutually exclusive scouting options. IDs never overlap with free agents.
export function draftPool(c: Career, origin = c.team) {
  const pick = pickNumber(c, origin)
  return positions
    .map((_, i) => {
      const key = c.season * 1000 + 700 + origin * 5 + i
      const p = rookie(
        key,
        i,
        68 + Math.round(7 * (1 - pick / c.league.length)) + ((i + c.seed + origin) % 3),
      )
      return { ...p, uid: 'draft-' + key, age: 19, salary: 5, debut: c.season, years: 3 }
    })
    .map(refresh)
}
export function release(p: Player): Player {
  return { ...p, years: 2, salary: asking(p) }
}
export function draft(c: Career, id: number, origin = c.team): Career {
  const t = c.league[c.team],
    out = t.players[id]
  if (!out || c.hero >= 0 || c.rounds.length || c.picks[origin] !== c.team) throw Error('当前不可选秀')
  const p = draftPool(c, origin).find((p) => p.pos === out.pos)!
  if (!hasSpace(t, out, p)) throw Error('超出工资帽')
  const picks = [...c.picks]
  picks[origin] = -1
  const line =
    '首轮第 ' + pickNumber(c, origin) + ' 顺位选中 ' + p.name + '，' + out.name + ' 进入自由市场。'
  return log(
    {
      ...c,
      drafted: true,
      released: [...(c.released ?? []), out.uid],
      picks,
      pool: [...c.pool, release(out)],
      league: c.league.map((team) => (team === t ? replace(t, id, p) : team)),
    },
    line,
  )
}

export function extend(c: Career, id: number): Career {
  const t = c.league[c.team],
    p = t.players[id]
  if (!p || p.age >= 38 || c.hero >= 0 || yearsLeft(p) !== 1) throw Error('仅可续约合同年的球员')
  const renewed = { ...p, years: 3, salary: asking(p) }
  if (!hasSpace(t, p, renewed)) throw Error('超出工资帽')
  return log(
    { ...c, league: c.league.map((team) => (team === t ? replace(t, id, renewed) : team)) },
    p.name + ' 续签至 S' + (c.season + 2) + '，年薪 ' + renewed.salary + ' M。',
  )
}
export function activate(c: Career, id: number, uid: string): Career {
  const t = c.league[c.team],
    out = t.players[id],
    p = t.reserves?.find((x) => x.uid === uid)
  if (c.hero >= 0 || c.rounds.length || !p || !out || !hasSpace(t, out, p) || !canReplace(t, out, p))
    throw Error('检查季前窗口、位置深度和薪资')
  const reserves = t.reserves!.map((a) => (a === p ? out : a))
  return log(
    { ...c, league: c.league.map((team) => (team === t ? replace({ ...t, reserves }, id, p) : team)) },
    p.name + ' 进入比赛名单，' + out.name + ' 转至预备队。',
  )
}

function reorder(team: Team) {
  const available = team.players.map((p, i) => ({ p, i, score: value(p, team) }))
  // Prefer a natural starter, then use closest remaining replacements.
  const lineup = team.players.map((_, i) => {
    const score = (row: (typeof available)[number]) =>
      row.score - 16 * Math.abs(positions.indexOf(row.p.pos) - (i % 5))
    available.sort((a, b) => score(b) - score(a))
    return available.shift()!.i
  })
  return assess({ ...team, plan: { ...team.plan, lineup } })
}

// The season engine passes aged rosters with the outgoing season's unspent picks.
// Never touch a human player's slot: its contract belongs to the agent system.
export function offseason(c: Career) {
  const moves: string[] = []
  const pool = [...c.pool]
  const outgoing = { ...c, season: c.season - 1, history: c.history.slice(0, -1) }
  const league = c.league.map((team) => {
    const managed = c.hero < 0 && team.id === c.team
    const hero = team.id === c.team ? c.hero : -1
    const players = [...team.players]
    const t = { ...team, players }
    const reserves: Player[] = []
    const depth = [...(team.reserves ?? [])].sort(
      (a, b) => yearsLeft(b) - yearsLeft(a) || value(b, t) - value(a, t),
    )
    for (const p of depth) {
      if (yearsLeft(p) > 1) reserves.push({ ...p, years: yearsLeft(p) - 1 })
      else if (team.code && reserves.length < 6) reserves.push(release(p))
      else pool.push(release(p))
    }
    const picks = c.picks
      .flatMap((owner, i) => (owner === t.id ? [i] : []))
      .sort((a, b) => pickNumber(outgoing, a) - pickNumber(outgoing, b))
    // A generated replacement for retirement gets a minimum deal instead of forcing an overrun.
    for (const [i, p] of players.entries()) {
      if (i !== hero && p.uid === 'r' + (c.season * 1000 + 100 + t.id * 10 + i))
        players[i] = { ...p, salary: 3, years: 3 }
    }
    // Expiring deals compete for cap space in order of team preference.
    const order = players.map((p, i) => ({ p, i })).sort((a, b) => value(b.p, t) - value(a.p, t))
    for (const { p, i } of order) {
      if (i === hero) continue
      if (yearsLeft(p) > 1) {
        players[i] = { ...p, years: yearsLeft(p) - 1 }
        continue
      }
      const available = cap - payroll(t) + p.salary
      if (!managed && asking(p) <= available && value(p, t) >= 75) {
        players[i] = { ...p, years: 3, salary: asking(p) }
        continue
      }
      pool.push(release(p))
      const position = positions.indexOf(p.pos)
      const callUp = reserves
        .filter((a) => a.pos === p.pos && a.salary <= available)
        .sort((a, b) => value(b, t) - value(a, t))[0]
      if (picks.length && available >= 5) {
        const origin = picks.shift()!
        const prospect = draftPool(outgoing, origin)[position]
        players[i] = { ...prospect, debut: c.season }
        moves.push(
          t.name +
            ' 使用 ' +
            c.league[origin].name +
            ' 首轮签选中 ' +
            prospect.name +
            '，' +
            p.name +
            ' 到期离队。',
        )
      } else {
        const fresh = rookie(c.season * 1000 + 450 + t.id * 10 + i, position, 66)
        players[i] = callUp ?? {
          ...fresh,
          uid: 'walkon-' + c.season + '-' + t.id + '-' + i,
          years: 2,
          salary: 3,
          debut: c.season,
        }
        if (callUp) reserves.splice(reserves.indexOf(callUp), 1)
        if (managed || p.overall >= 80)
          moves.push(t.name + ' 的 ' + p.name + ' 合同到期，' + players[i].name + ' 补位。')
      }
    }
    for (const origin of picks) {
      const board = draftPool(outgoing, origin)
      const target = players
        .map((p, i) => ({ p, i, next: board[positions.indexOf(p.pos)] }))
        .filter(
          ({ p, i, next }) =>
            i !== hero && !managed && hasSpace(t, p, next) && value(next, t) > value(p, t),
        )
        .sort((a, b) => value(a.p, t) - value(b.p, t))[0]
      if (target) {
        pool.push(release(target.p))
        players[target.i] = { ...target.next, debut: c.season }
        moves.push(t.name + ' 选中 ' + target.next.name + '，替换 ' + target.p.name + '。')
      } else if (managed) moves.push(t.name + ' 没有合适的到期空位，未使用的首轮签失效。')
    }
    return assess({ ...t, reserves, players: uniqueNumbers(players) })
  })

  // Both sides must improve according to their own front office. A club trades at most once.
  const ai = league.filter((t) => t.id !== c.team)
  const proposals: { a: number; b: number; i: number; j: number; gain: number }[] = []
  for (const a of ai)
    for (const b of ai) {
      if (b.id <= a.id) continue
      for (const [i, p] of a.players.entries())
        for (const [j, q] of b.players.entries()) {
          if (p.pos !== q.pos || !hasSpace(a, p, q) || !hasSpace(b, q, p)) continue
          const first = value(q, a) - value(p, a),
            second = value(p, b) - value(q, b)
          if (first > 0.3 && second > 0.3)
            proposals.push({ a: a.id, b: b.id, i, j, gain: first + second })
        }
    }
  const traded = new Set<number>()
  for (const { a, b, i, j } of proposals.sort((x, y) => y.gain - x.gain)) {
    if (traded.has(a) || traded.has(b)) continue
    const p = league[a].players[i],
      q = league[b].players[j]
    league[a] = replace(league[a], i, q)
    league[b] = replace(league[b], j, p)
    traded.add(a)
    traded.add(b)
    moves.push(league[a].name + ' 送出 ' + p.name + '，从 ' + league[b].name + ' 得到 ' + q.name + '。')
  }

  // Give lower-ranked franchises first refusal on a single free-agent upgrade.
  const order =
    c.history
      .at(-1)
      ?.table?.map((row) => row.id)
      .reverse() ?? league.map((t) => t.id)
  for (const id of order) {
    if (id === c.team && c.hero < 0) continue
    const t = league[id]
    let bestGain = 2.5,
      slot = -1,
      target = -1
    const candidates = pool.map((p) => value(p, t))
    for (const [i, p] of t.players.entries()) {
      if (id === c.team && i === c.hero) continue
      const current = value(p, t)
      for (const [j, q] of pool.entries()) {
        const gain = candidates[j] - current
        if (gain > bestGain && q.pos === p.pos && hasSpace(t, p, q)) {
          bestGain = gain
          slot = i
          target = j
        }
      }
    }
    if (target !== -1) {
      const [signed] = pool.splice(target, 1)
      pool.push(release(t.players[slot]))
      league[id] = replace(t, slot, signed)
      moves.push(t.name + ' 签下 ' + signed.name + '，年薪 ' + signed.salary + ' M。')
    }
    if (id !== c.team) league[id] = reorder(league[id])
  }
  // A two-year development deal costs cap space only after activation.
  // Leave valuable free agents available to the human GM until the next season.
  for (const id of order) {
    const t = league[id]
    if (!t.code) continue
    const reserves = [...(t.reserves ?? [])]
    while (reserves.length < 6) {
      let index = -1,
        score = -Infinity
      for (const [i, p] of pool.entries()) {
        if (!p.uid.startsWith('nba') || p.overall >= 80) continue
        const depth = reserves.filter((a) => a.pos === p.pos).length
        const ranking = value(p, t) - depth * 4
        if (ranking > score) {
          score = ranking
          index = i
        }
      }
      if (index < 0) break
      reserves.push(...pool.splice(index, 1))
    }
    league[id] = { ...t, reserves }
  }
  return { league, pool, moves }
}
