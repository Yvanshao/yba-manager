import { clamp, random, skills, type Player } from './league.ts'
import { identity } from './world.ts'
import { agentFor, clubFit, type Life } from './agency.ts'
import type { Career } from './season.ts'
import type { Stat } from './match.ts'
export const stories = [
  ['本地球鞋品牌邀请你参加拍摄', '出席 · 代言收入与声望，放弃本轮训练', '婉拒 · 专注训练，教练信任 +2'],
  ['队友想和你加练挡拆', '合练 · 默契 +10，放弃本轮训练', '个人训练 · 默契 −2，保留训练机会'],
  ['赛后记者追问轮换安排', '公开争取球权 · 声望 +5，信任 −3', '支持教练 · 信任 +2，默契 +3'],
  [
    '经纪人发现出场时间低于预期',
    '要求交涉 · 尝试提高地位，失败会损失信任',
    '耐心等待 · 满意度 −3，默契 +5',
  ],
]
export function respond(c: Career, first: boolean): Career {
  const life = c.life
  if (!life || life.story === undefined) throw Error('没有待处理事件')
  const l = { ...life },
    agent = agentFor(l),
    id = life.story
  let trust = c.trust,
    trained = c.trained
  if (first && id < 2 && trained) throw Error('本轮已训练')
  let message = ''
  if (id === 0) {
    if (first) {
      const income =
        Math.round(agent.charm * 0.02 * (agent.id === 2 ? 2 : 1) * (1 - agent.fee / 100) * 10) / 10
      l.cash += income
      l.rep += 4
      l.fans += 800
      trained = true
      message = '到账 ' + income + ' M'
    } else trust += 2
  } else if (id === 1) {
    l.sync += first ? 10 : -2
    if (first) trained = true
  } else if (id === 2) {
    if (first) {
      l.rep += 5
      trust -= 3
    } else {
      trust += 2
      l.sync += 3
    }
  } else if (first) {
    const ok = random(c.seed + Math.imul(c.rounds.length, 77111))() < (agent.deal + l.bond * 0.25) / 125
    trust += ok ? 4 : -2
    l.satisfaction += ok ? 8 : -4
    l.bond += ok ? 3 : -3
    message = ok ? '交涉成功' : '交涉未果'
  } else {
    l.satisfaction -= 3
    l.sync += 5
  }
  const line = stories[id][0] + ' · ' + stories[id][first ? 1 : 2].split(' · ')[0] + ' ' + message
  return {
    ...c,
    trained,
    trust: clamp(trust, 0, 25),
    news: [line, ...c.news].slice(0, 6),
    life: {
      ...l,
      story: undefined,
      events: l.events + 1,
      rep: clamp(l.rep, 0, 100),
      sync: clamp(l.sync, 0, 100),
      satisfaction: clamp(l.satisfaction, 0, 100),
      bond: clamp(l.bond, 0, 100),
      record: [line, ...l.record].slice(0, 20),
    },
  }
}
export function progress(c: Career, stat: Stat, won: boolean, round: number) {
  const l = c.life!,
    a = agentFor(l),
    t = c.league[c.team],
    p = t.players[c.hero]
  const market = identity(t).market
  const fit = clubFit(p, t),
    performance = stat.pts + stat.ast * 2 + stat.reb + stat.blk + stat.stl - stat.tov
  const delivered = stat.seconds / 60 + 2 >= l.promise
  const reputation =
    Number(performance >= 8) +
    Number(performance >= 18) +
    Number(a.id === 2 && won) +
    Number(won && l.goal === 1)
  const value = clamp(l.rep + reputation, 0, 100)
  const rng = random(c.seed ^ Math.imul(round, 0x8a33f1))
  const next = {
    ...l,
    rival: t.players[c.plan.lineup[(c.plan.lineup.indexOf(c.hero) + 5) % 10]].name,
    rep: value,
    fans: l.fans + Math.round((Math.max(0, performance + 12) * a.charm * (0.8 + 0.08 * market)) / 20),
    sync: clamp(l.sync + (won ? 2 : 1), 0, 100),
    satisfaction: clamp(l.satisfaction + (delivered ? 2 : -4) + (won ? 1 : -1), 0, 100),
    experience: clamp(l.experience + Number(won), 0, 100),
    bond: clamp(l.bond + (delivered ? 1 : -1) + Number(a.loyalty >= 85 && won), 0, 100),
  }
  if (l.story === undefined && (round === 1 || rng() < 0.205 + 0.009 * market)) {
    next.story = !delivered && l.satisfaction < 56 ? 3 : round === 1 ? 1 : Math.floor(rng() * 3)
  }
  const delta =
    (performance >= 10 ? 2 : performance >= 4 ? 1 : -1) +
    (fit >= 84 ? 1 : fit < 71 ? -1 : 0) +
    (p.persona === c.staff[0].trait && won ? 1 : 0)
  return { trust: clamp(c.trust + delta, 0, 25), life: next }
}
export function offSeason(l: Life, p: Player, champion: boolean): Life {
  const a = agentFor(l)
  const cash = Math.round((l.cash + p.salary * (1 - a.fee / 100)) * 100) / 100
  return {
    ...l,
    cash,
    years: Math.max(0, l.years - 1),
    term: Math.max(0, l.term - 1),
    rep: clamp(l.rep + (champion ? 12 : 0), 0, 100),
    story: undefined,
    agentChanged: false,
    locked: false,
    record: ['赛季薪金结算 · ' + p.salary + ' M，佣金 ' + a.fee + '%', ...l.record].slice(0, 20),
  }
}
export function trainingLimit(c: Career, id: number, index: number) {
  if (!c.life) return 99
  const p = c.league[c.team].players[id]
  return Math.max(p[skills[index]], index === c.life.focus ? 96 : index === p.style ? 92 : 84)
}
