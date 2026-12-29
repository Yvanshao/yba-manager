import { clamp, positions, random, type Team, type Player } from './league.ts'
import { cap, payroll, firstStaff, fit, ideas, uniqueNumbers, assess } from './people.ts'
import { identity } from './world.ts'
import type { Career } from './season.ts'
export const goals = ['上场机会', '争冠', '高薪', '个人品牌', '长期培养', '战术核心']
export const agents = [
  ['乔宁', '初芽体育', '新秀培养', '耐心', '成长营', 29, 6, 2, 0, 63, 67, 61, 70, 91, 94, 91, 64],
  ['方奕', '经纬事务所', '职业规划', '稳健', '体系优选', 37, 7, 2, 0, 76, 75, 75, 77, 93, 81, 89, 71],
  ['程澜', '聚光体育', '商业帝国', '外向', '品牌曝光', 34, 12, 1, 0, 87, 95, 74, 82, 64, 55, 60, 93],
  ['柏燃', '远投经纪', '冒险派', '激进', '高价竞标', 31, 10, 1, 0, 69, 86, 83, 79, 62, 59, 52, 98],
  ['顾岚', '冠途联盟', '争冠资源', '务实', '豪门内推', 42, 11, 2, 35, 92, 81, 83, 97, 84, 75, 75, 86],
  ['陆诚', '衡信体育', '顶级谈判', '强势', '合同加价', 45, 14, 2, 55, 96, 90, 98, 93, 83, 61, 78, 92],
].map(
  (
    [
      name,
      company,
      type,
      manner,
      skill,
      age,
      fee,
      term,
      need,
      fame,
      charm,
      deal,
      network,
      eye,
      growth,
      loyalty,
      ambition,
    ],
    id,
  ) => ({
    id,
    name: String(name),
    company: String(company),
    type: String(type),
    manner: String(manner),
    skill: String(skill),
    age: +age,
    fee: +fee,
    term: +term,
    need: +need,
    fame: +fame,
    charm: +charm,
    deal: +deal,
    network: +network,
    eye: +eye,
    growth: +growth,
    loyalty: +loyalty,
    ambition: +ambition,
    rating: Math.round((+deal + +network + +eye + +growth + +fame) / 5),
  }),
)
export type Agent = (typeof agents)[number]
export type Life = {
  agent: number
  term: number
  bond: number
  experience: number
  goal: number
  focus: number
  rep: number
  fans: number
  cash: number
  years: number
  promise: number
  satisfaction: number
  sync: number
  events: number
  story?: number
  locked: boolean
  agentChanged: boolean
  hand: number
  span: number
  energy: number
  rival: string
  record: string[]
}
export function newLife(agent = 0, goal = 0, focus = 0): Life {
  return {
    agent,
    term: agents[agent].term,
    bond: 45,
    experience: 0,
    goal,
    focus,
    rep: 0,
    fans: 120,
    cash: 0,
    years: 1,
    promise: 11,
    satisfaction: 60,
    sync: 35,
    events: 0,
    locked: false,
    agentChanged: false,
    hand: 0,
    span: 0,
    energy: 5,
    rival: '',
    record: [],
  }
}
export function agentFor(l: Life) {
  const a = agents[l.agent],
    b = Math.floor(l.experience / 5)
  return {
    ...a,
    network: Math.min(99, a.network + b),
    deal: Math.min(99, a.deal + b),
    fame: Math.min(99, a.fame + b),
  }
}
export function clubFit(p: Player, t: Team) {
  const slot = positions.indexOf(p.pos)
  const head = firstStaff(t.id)[0]
  return clamp(
    fit(p, t.plan, slot) + (head.idea === t.plan.offense ? 4 : 0) + (head.trait === p.persona ? 3 : 0),
    1,
    99,
  )
}
export function invitations(p: Player, clubs: Team[], l: Life, seed: number, exclude = -1) {
  const a = agentFor(l)
  return clubs
    .flatMap((t) => {
      if (t.id === exclude) return []
      const players = t.plan.lineup.map((i) => t.players[i])
      const index = players.map((v) => v.pos).lastIndexOf(p.pos)
      if (index < 0) return []
      const id = t.plan.lineup[index],
        backup = players[index],
        starter = players[index % 5]
      if (
        exclude >= 0 &&
        backup.salary > p.salary &&
        payroll(clubs[exclude]) + backup.salary - p.salary > cap
      )
        return []
      const space = cap - payroll(t) + backup.salary
      if (space < 3) return []
      const { type, culture, market } = identity(t)
      const mentor = firstStaff(t.id)[3].level
      const match = clubFit(p, t),
        gap = p.overall - backup.overall
      const role = p.overall + Math.round((match - 78) / 4) - starter.overall
      const minutes = role >= 0 ? 27 : role >= -5 ? 16 : 11
      const pay = Math.min(
        space,
        Math.round(clamp(5 + (p.overall - 72) * 0.65 + (a.deal - 65) * 0.1 + l.rep * 0.05, 3, 25)),
      )
      const goal = [
        minutes * 0.53,
        (t.overall - 70) * 1.7,
        pay * 1.4,
        market * 3,
        (type === 0 ? 8 : 0) + (mentor - 68) * 0.8,
        role + 12,
      ][l.goal]
      const connection =
        (a.id === 4 && (type === 1 || t.overall >= 78) ? 9 : 0) +
        (a.id === 2 ? market : 0) +
        (a.id === 0 && type === 0 ? 6 : 0) +
        (a.id === 1 ? (match - 70) * 0.3 : 0)
      const noise = random(seed ^ Math.imul(0x9e3779b9, t.id + 1))() * 11
      const reach =
        (a.fame + l.rep - 80) * market * 0.025 +
        (a.network - 70) * Math.max(0, -gap) * 0.012 +
        (a.ambition - 70) * (t.overall - 75) * 0.012
      const interest = Math.round(
        reach +
          gap * 1.3 +
          match * 0.5 +
          goal +
          connection +
          noise +
          (p.potential === 'S' ? 4 : p.potential === 'A' ? 2 : 0) +
          l.rep * 0.13 +
          space * 0.12 +
          (a.network - 60) * 0.12,
      )
      return [
        {
          club: t.id,
          id,
          mentor,
          match,
          minutes,
          pay,
          space,
          interest,
          culture,
          market,
          scheme: ideas[firstStaff(t.id)[0].idea],
          rival: starter.name,
          risk: minutes === 11 ? '首发竞争激烈' : market >= 4 ? '媒体压力较大' : '市场曝光有限',
        },
      ]
    })
    .sort((x, y) => y.interest - x.interest)
}
export type Invite = ReturnType<typeof invitations>[number]
export function tryout(p: Player, o: Invite, l: Life, seed: number, route: number) {
  if (!Number.isInteger(route) || route < 0 || route > 2) throw Error('未知试训项目')
  const a = agentFor(l)
  const drill = [(p.inside + p.three) / 2, p.pass, (p.def + p.reb) / 2][route]
  const roll = random(seed ^ Math.imul(o.club + 1, 0x73ba953))()
  const grade = Math.round(clamp(drill * 0.65 + o.match * 0.25 + a.eye * 0.1 + roll * 12 - 6, 40, 99))
  const shift = Math.round((grade - 73) * 0.6)
  const risk = a.id === 3 && roll < 0.38
  const pay = clamp(o.pay + Math.round(shift * 0.35) + (risk ? -3 : a.id === 3 ? 4 : 0), 3, o.space)
  return {
    grade,
    shift,
    pay,
    risk,
    minutes: clamp(o.minutes + Math.round(shift / 2), 9, 30),
    years: grade >= 78 ? 2 : 1,
  }
}
export function inviteLimit(l: Life) {
  return agentFor(l).network >= 80 ? 4 : 3
}
export function switchAgent(c: Career, id: number): Career {
  if (!c.life || !Number.isInteger(id)) throw Error('仅限球员生涯')
  const l = c.life,
    a = agents[id]
  if (!a || l.rep < a.need || l.agentChanged || (l.agent === id && l.term > 0))
    throw Error('当前无法签约')
  const same = l.agent === id
  const life = {
    ...l,
    agent: id,
    term: a.term,
    agentChanged: true,
    experience: same ? l.experience : 0,
    bond: same ? Math.min(100, l.bond + 10) : 35,
    rep: Math.max(0, l.rep - (l.term > 0 ? 4 : 0)),
  }
  const line = (same ? '续约' : '签约') + a.name + ' · ' + a.term + ' 季代理合同'
  return {
    ...c,
    life: { ...life, record: [line, ...l.record].slice(0, 20) },
    news: [line, ...c.news].slice(0, 6),
  }
}
export function renewal(c: Career) {
  const p = c.league[c.team].players[c.hero],
    l = c.life!,
    a = agentFor(l)
  const base = Math.round((p.overall - 68) * 0.85 + (a.deal - 60) * 0.12 + l.rep * 0.05)
  return Math.min(Math.max(3, cap - payroll(c.league[c.team]) + p.salary), clamp(base, 3, 26))
}
// Off-season only. Transactions never invalidate a completed game's AI lineup.
export function contract(c: Career, dest: number, long: boolean): Career {
  const l = c.life
  if (!l || !l.term || l.years > 0 || c.rounds.length || l.locked || c.hero < 0)
    throw Error('只可在开季前谈判一次')
  const current = c.league[c.team],
    hero = current.players[c.hero],
    league = [...c.league]
  const same = c.team === dest
  const offer = invitations(hero, league, l, c.seed, c.team)
    .slice(0, inviteLimit(l))
    .find((o) => o.club === dest)
  if (!same && !offer) throw Error('没有该队报价')
  const target = league[dest]
  const slot = offer?.id ?? c.hero
  const salary = Math.max(3, (offer?.pay ?? renewal(c)) - (long ? 1 : 0))
  const old = target.players[slot]
  if (!same) {
    const back = old.salary + payroll(current) - hero.salary
    if (back > cap && back > payroll(current)) throw Error('原球队无法承担薪资')
    const players = [...current.players]
    players[c.hero] = old
    league[c.team] = assess({ ...current, players: uniqueNumbers(players) })
  }
  const players = [...target.players]
  players[slot] = { ...hero, salary, years: long ? 3 : 1 }
  league[dest] = assess({ ...target, players: uniqueNumbers(players) })
  const line =
    (same ? '续约' : '转会至') + target.name + ' · ' + (long ? 3 : 1) + ' 季 × ' + salary + ' M'
  return {
    ...c,
    team: dest,
    hero: slot,
    league,
    staff: same ? c.staff : firstStaff(dest),
    plan: same ? c.plan : target.plan,
    mascot: same ? c.mascot : dest % 5,
    trust: same ? c.trust : 2,
    moves: [...c.moves, line],
    news: [line, ...c.news].slice(0, 6),
    life: {
      ...l,
      locked: true,
      years: long ? 3 : 1,
      sync: same ? l.sync : 32,
      promise: offer?.minutes ?? l.promise,
      rival: offer?.rival ?? l.rival,
      record: [line, ...l.record].slice(0, 20),
    },
  }
}
export function validateLife(l: Life) {
  return (
    !!l &&
    Number.isInteger(l.span) &&
    l.span >= 0 &&
    l.span <= 250 &&
    [0, 1].includes(l.hand) &&
    l.energy <= 10 &&
    l.promise <= 40 &&
    Number.isInteger(l.events) &&
    l.events >= 0 &&
    Number.isInteger(l.years) &&
    Number.isInteger(l.term) &&
    l.term <= 2 &&
    l.years <= 3 &&
    typeof l.locked === 'boolean' &&
    typeof l.agentChanged === 'boolean' &&
    !!(l.years || !l.locked) &&
    !!(l.term || !l.agentChanged) &&
    typeof l.rival === 'string' &&
    !!agents[l.agent] &&
    Number.isInteger(l.agent) &&
    !!goals[l.goal] &&
    Number.isInteger(l.goal) &&
    Number.isInteger(l.focus) &&
    l.focus >= 0 &&
    l.focus < 5 &&
    [l.rep, l.bond, l.satisfaction, l.sync, l.experience].every(
      (n) => Number.isFinite(n) && n >= 0 && n <= 100,
    ) &&
    [l.cash, l.term, l.years, l.promise, l.fans, l.energy].every((n) => Number.isFinite(n) && n >= 0) &&
    Array.isArray(l.record) &&
    l.record.every((v) => typeof v === 'string') &&
    (l.story === undefined || (Number.isInteger(l.story) && l.story >= 0 && l.story < 4))
  )
}
