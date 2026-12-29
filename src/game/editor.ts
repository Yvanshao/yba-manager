import { teams, skills, positions, best, type Team, type Player } from './league.ts'
import { assess, market, rookie, uniqueNumbers, payroll, cap } from './people.ts'

export const leagueTemplate = (league = teams) =>
  JSON.stringify(
    {
      format: 'YBA-2',
      attribution: league[0].edition
        ? {
            authors: 'English Wikipedia contributors',
            license: 'https://creativecommons.org/licenses/by-sa/4.0/',
            sources: 'https://github.com/Yvanshao/yba-manager/tree/main/src/packs',
            edition: league[0].edition,
            modifications: 'Translated, changed roster size, assigned simulation roles and attributes.',
          }
        : undefined,
      teams: league.map(({ name, en, arena, color, shade, kit, badge, players }) => ({
        name,
        en,
        arena,
        color,
        shade,
        kit,
        badge,
        players: players.map(({ name, pos, age, number, inside, three, pass, def, reb }) => ({
          name,
          pos,
          age,
          number,
          inside,
          three,
          pass,
          def,
          reb,
        })),
      })),
    },
    null,
    2,
  )
const bounded = (n: unknown, min: number, max: number) =>
  typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max
const validName = (s: unknown, max: number) =>
  typeof s === 'string' && s.trim().length > 0 && s.length <= max
export function parseLeague(text: string): Team[] {
  if (text.length > 500000) throw Error('文件过大，最多 500 KB 文本')
  const data = JSON.parse(text)
  if (data?.format !== 'YBA-2' || !Array.isArray(data.teams) || !bounded(data.teams.length, 4, 30))
    throw Error('需要 YBA-2 格式及 4～30 支球队')
  const names = new Set<string>()
  return data.teams.map((t: Team, id: number) => {
    if (
      !t ||
      !validName(t.name, 24) ||
      names.has(t.name.trim()) ||
      !validName(t.en, 32) ||
      !validName(t.arena, 32) ||
      ![t.color, t.shade].every((s) => /^#[0-9a-f]{6}$/i.test(s)) ||
      !bounded(t.badge, 0, 29) ||
      !bounded(t.kit, 0, 2)
    )
      throw Error('第 ' + (id + 1) + ' 队名称重复或球队信息不完整')
    names.add(t.name.trim())
    if (!Array.isArray(t.players) || t.players.length !== 10) throw Error(t.name + ' 需要 10 名球员')
    const base = teams[id % 8]
    const nums = new Set<number>()
    const players = t.players.map((p: Player, i) => {
      if (
        !p ||
        !validName(p.name, 36) ||
        !positions.includes(p.pos) ||
        !bounded(p.age, 16, 55) ||
        !bounded(p.number, 0, 99) ||
        nums.has(p.number) ||
        !skills.every((k) => bounded(p[k], 35, 99))
      )
        throw Error(t.name + ' 第 ' + (i + 1) + ' 位球员信息错误或号码重复')
      nums.add(p.number)
      return {
        ...base.players[i],
        name: p.name.trim(),
        uid: 'i' + id + '-' + i,
        pos: p.pos,
        number: p.number,
        age: p.age,
        inside: p.inside,
        three: p.three,
        pass: p.pass,
        def: p.def,
        reb: p.reb,
        style: best(p),
      }
    })
    const club = assess({
      ...base,
      id,
      players,
      name: t.name.trim(),
      en: t.en,
      arena: t.arena,
      color: t.color,
      shade: t.shade,
      kit: t.kit,
      badge: t.badge,
      style: '自定义阵容',
    })
    club.players.forEach((p) => (p.salary = Math.max(3, p.overall - 68)))
    return club
  })
}
export type Brand = {
  city: string
  name: string
  color: string
  shade: string
  kit: number
  badge: number
}
export function expansion(league: Team[], brand: Brand, picks: number[], signings: number[]) {
  const id = league.length,
    full = brand.city.trim() + brand.name.trim()
  if (
    !brand.city.trim() ||
    !brand.name.trim() ||
    league.some((t) => t.name === full) ||
    picks.length !== 5 ||
    signings.length !== 5
  )
    throw Error('请填写城市及不重复的队名，并完成十人名单')
  const pool = market(1)
  const clubs = structuredClone(league)
  const taken = new Set<number>()
  const starters = picks.map((choice, i) => {
    const from = clubs[Math.floor(choice / 10)],
      slot = choice % 10
    if (!from || slot < 5 || taken.has(choice) || from.players[slot].pos !== positions[i])
      throw Error('请在每个位置选择一名未受保护的替补')
    taken.add(choice)
    const pick = from.players[slot]
    from.players[slot] = rookie(500 + i, i, 67)
    from.players = uniqueNumbers(from.players)
    return pick
  })
  const bench = signings.map((pick, i) => {
    if (pool[pick]?.pos !== positions[i]) throw Error('自由球员位置不符')
    return pool[pick]
  })
  const players = uniqueNumbers([...starters, ...bench])
  const lineup = players.map((_, i) => {
    const j = i % 5
    return players[j].overall < players[j + 5].overall ? (i + 5) % 10 : i
  })
  const team = assess({
    ...teams[0],
    plan: { ...teams[0].plan, lineup },
    id,
    name: full,
    en: 'Expansion',
    style: '扩军新秀',
    arena: brand.city + ' 主场',
    badge: brand.badge,
    kit: brand.kit,
    color: brand.color,
    shade: brand.shade,
    players,
  })
  if (payroll(team) > cap) throw Error('超过工资帽，请调整签约')
  return [...clubs.map(assess), team]
}
