import {
  skills,
  positions,
  clamp,
  random,
  teams,
  best,
  type Plan,
  type Player,
  type Team,
} from './league.ts'

export const traits = ['沉稳', '好胜', '团队型']
export const mascots = ['应援 · 士气', '铁壁 · 防守', '冲锋 · 进攻', '高塔 · 篮板', '声浪 · 氛围']
export const roles = ['主教练', '进攻教练', '防守教练', '发展教练', '体能教练']
export const ideas = ['团队传导', '空间投射', '强硬对抗']
export const habits = ['耐心指导', '高压训练', '鼓舞人心']
export type Coach = {
  name: string
  role: number
  idea: number
  trait: number
  level: number
  cost: number
  years: number
  familiar: number
  pro: boolean
  registered: boolean
}
export const staffCap = 23
export const cap = 122
export const payroll = (t: Team) => t.players.reduce((n, p) => n + p.salary, 0)
export const staffPay = (staff: Coach[]) => staff.reduce((n, k) => n + k.cost, 0)
const surnames = [...'谢程于冷纪骆贾尚孟岑荣贺康吴蔡钟任明柏关甘兰迟安宁蒲曾万葛唐']
const names =
  '言枫 予光 飞 晨松 瑞 冬 青禾 俊 尧 恒远 云 山海 初 格 森 炎 良 博 义 泽 秋 航 原 林 齐 临风 知 夏 雁 华 石 乐'.split(
    ' ',
  )
export function coach(role: number, idea: number, season = 1, club = 0): Coach {
  const level = 72 + ((role * 7 + idea * 5 + season * 3 + club) % 18)
  return {
    role,
    idea,
    trait: (idea + role + season) % 3,
    level,
    name:
      surnames[(role * 3 + idea + club) % 30] +
      names[(season + role * 3 + club * 5 + idea * 7) % names.length],
    cost: 2 + Math.floor((level - 72) / 5),
    years: 2,
    familiar: 0,
    pro: role === 0 && idea === 2,
    registered: false,
  }
}
export function firstStaff(id: number) {
  return roles.map((_, role) => ({ ...coach(role, (role + id) % 3, 1, id), familiar: 5 }))
}
export const fit = (p: Player, plan: Plan, slot: number) => {
  const ideal = positions.indexOf(p.pos)
  const specialty = plan.offense === 1 ? p.three : plan.offense === 2 ? p.inside : p.pass
  const defense = plan.defense === 2 ? p.reb : p.def
  return clamp(
    Math.round(0.54 * specialty + 0.34 * defense + 0.12 * p.pass + 6 - 7 * Math.abs(ideal - (slot % 5))),
    0,
    99,
  )
}
export const rating = (p: Player, plan: Plan, slot: number) =>
  Math.round(p.overall * 0.68 + fit(p, plan, slot) * 0.32)
export function chemistry(staff: Coach[], plan: Plan, players: Player[]) {
  const [head, off, def, dev, fitness] = staff
  const cohesion = staff.filter((k) => k.idea === head.idea).length * 8 + 50
  const affinity = (k: Coach) =>
    plan.lineup.slice(0, 5).reduce((n, i) => {
      const p = players[i]
      return (
        n +
        Number((k.idea === 0 ? p.pass : k.idea === 1 ? p.three : p.inside) >= p.overall) +
        Number(p.persona === k.trait) * 0.5
      )
    }, 0) / 7.5
  const adapted = (k: Coach) => 0.4 + 0.12 * k.familiar
  const skill = (k: Coach, scheme: number) =>
    adapted(k) * ((k.level - 70) / 20 + affinity(k) + (k.idea === scheme ? 1 : 0) + cohesion / 100)
  const base = skill(head, plan.offense)
  const mood = players.reduce((n, p) => n + p.mood, 0) / players.length
  return {
    cohesion,
    affinity: Math.round(affinity(head) * 100),
    attack: (skill(off, plan.offense) + base * 0.4 - 2.7) * 0.006 + (mood - 60) * 0.00025,
    defense: (skill(def, plan.defense) + base * 0.4 - 2.7) * 0.006,
    growth: skill(dev, plan.offense) * 0.2 + (dev.trait === 0 ? 0.15 : 0),
    fitness: skill(fitness, plan.tempo) * 0.26,
    morale: Math.round(base) + (head.trait === 2 ? 2 : 0),
  }
}
export type Boost = { attack: number; defense: number; reb: number; fitness: number }
export function mascotFit(players: Player[], plan: Plan, m: number) {
  const five = plan.lineup.slice(0, 5).map((i) => players[i])
  const avg = (key: 'def' | 'reb' | 'inside' | 'three' | 'mood') =>
    five.reduce((n, p) => n + p[key], 0) / 5
  return [
    avg('mood') < 60,
    avg('def') >= 81,
    Math.max(avg('inside'), avg('three')) >= 82,
    avg('reb') >= 80,
    plan.tempo === 2,
  ][m]
}
export function boost(
  staff: Coach[],
  plan: Plan,
  players: Player[],
  mascot: number,
  home: boolean,
  fantasy: boolean,
): Boost {
  const { attack, defense, fitness } = chemistry(staff, plan, players)
  const active = home && fantasy
  const scale = mascotFit(players, plan, mascot) ? 1 : 0.7
  return {
    attack:
      attack +
      (active && mascot === 2 ? 0.006 * scale : 0) +
      (active && mascot === 4 ? 0.004 * scale : 0),
    defense: defense + (active && mascot === 1 ? 0.006 * scale : 0),
    reb: active && mascot === 3 ? scale : 0,
    fitness,
  }
}
export function talent(p: Player) {
  const h = Array.from(p.uid).reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 0)
  return h % 7
}
export function scout(p: Player) {
  const error = ((p.age + p.uid.length * 3 + p.number) % 5) - 2
  const projection = p.overall + Math.max(0, 29 - p.age) * 0.92 + talent(p) - 2 + error
  return projection >= 90 ? 'S' : projection >= 83 ? 'A' : projection >= 76 ? 'B' : 'C'
}
export function refresh(p: Player): Player {
  const weights = [
    [1, 1.3, 1.7, 1, 0.5],
    [1, 1.7, 1, 1, 0.7],
    [1.2, 1.1, 0.9, 1.3, 1],
    [1.4, 0.8, 0.6, 1.3, 1.4],
    [1.6, 0.4, 0.6, 1.4, 1.6],
  ][positions.indexOf(p.pos)]
  const overall = Math.round(
    skills.reduce((n, k, i) => n + p[k] * weights[i], 0) / weights.reduce((a, b) => a + b),
  )
  return { ...p, overall, potential: scout({ ...p, overall }) }
}
export function assess(t: Team): Team {
  const players = t.players.map(refresh)
  const avg = (key: (typeof skills)[number]) =>
    t.plan.lineup.slice(0, 5).reduce((v, i) => v + players[i][key], 0) / 5
  return {
    ...t,
    players,
    ratings: [
      Math.round((avg('inside') + avg('pass') + avg('three')) / 3),
      Math.round(avg('def')),
      Math.round(avg('reb')),
    ],
    overall: Math.round(players.reduce((n, p) => n + p.overall, 0) / players.length),
  }
}
export function rookie(key: number, pos: number, base = 66): Player {
  const rng = random(key * 7919 + 3)
  const p = {
    ...teams[0].players[pos],
    name:
      surnames[key % surnames.length] +
      names[(Math.floor(key / surnames.length) + key * 7) % names.length],
    uid: 'r' + key,
    number: (key % 98) + 1,
    age: 19 + (key % 6),
    skin: key % 4,
    hair: key % 3,
    persona: key % 3,
  }
  for (const k of skills) p[k] = clamp(base + Math.round(10 * rng() - 5) + (p[k] - 80) * 0.5)
  for (const k of skills) p[k] = Math.round(p[k])
  p.style = best(p)
  p.salary = Math.max(4, base - 63)
  return refresh(p)
}
export function market(season: number) {
  return Array.from({ length: 15 }, (_, i) =>
    rookie(season * 1000 + 60 + i, i % 5, 65 + Math.floor(i / 5) * 7),
  )
}
export function uniqueNumbers(players: Player[]) {
  const used = new Set<number>()
  return players.map((p) => {
    let number = p.number
    while (used.has(number)) number = (number + 1) % 100
    used.add(number)
    return { ...p, number }
  })
}
export function agePlayer(p: Player, season: number, id: number) {
  if (p.age >= 38) return rookie(season * 1000 + 100 + id, positions.indexOf(p.pos), 70)
  const next = { ...p, age: p.age + 1 }
  for (const [i, k] of skills.entries()) {
    const shift = (season + i + id) % 2
    next[k] = clamp(p[k] + (p.age < 26 ? 1 + shift : p.age >= 31 ? -1 - shift - Number(p.age >= 35) : 0))
  }
  return refresh(next)
}
export function prospect(
  name: string,
  position: number,
  style: number,
  height: number,
  weight: number,
  skin: number,
  hair: number,
) {
  const p = rookie(42, position, 71)
  p[skills[style]] = clamp(p[skills[style]] + 9)
  p.reb = clamp(p.reb + Math.round((height - 196) / 4))
  p.pass = clamp(p.pass - Math.round((height - 196) / 5))
  p.inside = clamp(p.inside + Math.round((weight - 92) / 5))
  p.three = clamp(p.three - Math.round((weight - 92) / 6))
  return refresh({ ...p, name, style, height, weight, skin, hair, age: 19, uid: 'my-player' })
}
