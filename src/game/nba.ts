import latest from '../packs/nba-2026-27.json' with { type: 'json' }
import east from '../packs/names-east.json' with { type: 'json' }
import central from '../packs/names-central.json' with { type: 'json' }
import west from '../packs/names-west.json' with { type: 'json' }
import incoming from '../packs/names-2026.json' with { type: 'json' }
const translated: Record<string, string> = { ...east, ...central, ...west, ...incoming }
import pack from '../packs/nba-2024-25.json' with { type: 'json' }
import { teams, best, clamp, positions, type Player, type Team } from './league.ts'
import { assess, refresh, uniqueNumbers, payroll, cap } from './people.ts'

interface Stats {
  GP: number
  GS: number
  MPG: number
  PPG: number
  RPG: number
  APG: number
  SPG: number
  BPG: number
  'FG%'?: number
  '3P%'?: number
}
type RecordRow = {
  name: string
  role: string
  number: number
  height: number
  weight: number
  age: number
  stats?: Stats
  source?: string
  statYear?: string
  statTeam?: string
}
type Club = {
  code: string
  en: string
  name: string
  conference: string
  division: string
  players: RecordRow[]
  source: string
}
export const clubs: Club[] = latest.clubs
export const signatures = ['第一步', '接球即投', '视野开阔', '外线铁闸', '二次起跳']
export const editions = [latest, pack]
const idFor = (edition: string, code: string, index: number) =>
  'nba' + edition.slice(-2) + '-' + code + '-' + index
const records = new Map(
  editions.flatMap((data) =>
    (data.clubs as Club[]).flatMap((t) =>
      t.players.map(
        (p, i) =>
          [
            idFor(data.edition, t.code, i),
            {
              ...p,
              club: t.name,
              rosterSource: t.source,
              season: data.edition,
              statYear: p.statYear ?? '2024–25',
              statTeam: p.statTeam ?? t.code,
              source: p.source ?? t.source,
            },
          ] as const,
      ),
    ),
  ),
)
export const fact = (p: Player) => records.get(p.uid)
// Custom palette, front-office priorities and role estimates. No team artwork.
const colors =
  '56dfa4 c1cbd6 ff9961 6fa8ff ff7786 ff526d e89773 73afff ffdb59 6de6ad ff795c 68e9ed f58394 78c6ff ff7772 ffcf55 88dfd0 6fcafd f78474 bf9aff ffd859 84b4ff d3a0ff ff975e b9a2ff 58ceff ff6b77 92b6ef facb77 cfd4dd'.split(
    ' ',
  )
const strategies = [
  1, 0, 1, 3, 0, 2, 4, 1, 2, 3, 2, 0, 1, 1, 0, 4, 1, 1, 0, 0, 4, 1, 3, 3, 2, 3, 1, 2, 0, 0,
]
// Editorial position and play-style choices for ambiguous multi-position roles.
const specialist = new Map([
  ['Stephen Curry', 1],
  ['Klay Thompson', 1],
  ['Damian Lillard', 1],
  ['Anthony Edwards', 1],
  ['LeBron James', 2],
  ['Nikola Jokić', 2],
  ['Luka Dončić', 2],
  ['Trae Young', 2],
  ['Chris Paul', 2],
  ['Victor Wembanyama', 3],
  ['Draymond Green', 3],
  ['Anthony Davis', 3],
  ['Rudy Gobert', 3],
  ['Domantas Sabonis', 4],
  ['Giannis Antetokounmpo', 0],
  ['Zion Williamson', 0],
])
function roleIndex(row: RecordRow) {
  const { height: h, role, stats: s } = row
  if (
    [
      'Luka Dončić',
      'Jrue Holiday',
      'James Harden',
      'Shai Gilgeous-Alexander',
      'Stephen Curry',
      'Josh Giddey',
      'Darius Garland',
    ].includes(row.name)
  )
    return 0
  if (
    ['Anthony Edwards', 'Jaylen Brown', 'Donovan Mitchell', 'Devin Booker', 'Austin Reaves'].includes(
      row.name,
    )
  )
    return 1
  if (['Anthony Davis', 'Victor Wembanyama', 'Karl-Anthony Towns'].includes(row.name)) return 4
  if (['Jayson Tatum', 'Kawhi Leonard', 'Brandon Ingram'].includes(row.name)) return 2
  if (role === 'C') return 4
  if (role === 'F/C') return h >= 208 ? 4 : 3
  if (role === 'F') return h >= 204 || (s?.RPG ?? 0) > 6 ? 3 : 2
  if ((s?.APG ?? 0) >= 4.5 || h < 191) return 0
  return role === 'G/F' && h >= 198 ? 2 : 1
}
function project(row: RecordRow, uid: string, pos: number, index: number) {
  const { name, number, height, weight, age, stats: s } = row
  const guard = pos < 2,
    big = pos >= 3
  const minutes = s?.MPG ?? 9,
    quality = Math.min(1, ((s?.GP ?? 0) * minutes) / 500)
  const shrink = (n: number, avg: number) => quality * n + (1 - quality) * avg
  const pts = shrink(s?.PPG ?? 4, 4),
    reb = shrink(s?.RPG ?? 2, 2),
    ast = shrink(s?.APG ?? 1, 1)
  const pct = shrink(Math.min(0.48, s?.['3P%'] ?? (big ? 0.3 : 0.35)), big ? 0.28 : 0.34)
  const fg = shrink(s?.['FG%'] ?? 0.46, 0.46)
  const scoring = minutes * 0.31 + pts * 0.43
  const grade = (n: number) => clamp(Math.round(n), 43, 98)
  const skill = {
    inside: grade(59 + scoring + pts * 0.42 + (fg - 0.44) * 43 + (big ? 3 : 0)),
    three: grade(59 + scoring * 0.67 + (pct - 0.3) * 81 + (guard ? 5 : 0) + (big ? -3 : 2)),
    pass: grade(59 + scoring * 0.55 + ast * 3.15 + (guard ? 4 : 0)),
    def: grade(59 + minutes * 0.43 + shrink((s?.SPG ?? 0) * 7 + (s?.BPG ?? 0) * 6, 4) + (big ? 2 : 0)),
    reb: grade(54 + reb * 2.92 + minutes * 0.17 + (big ? 6 : 0) + (height - 195) * 0.19),
  }
  const style = specialist.get(name) ?? best(skill)
  if (specialist.has(name)) {
    const k = (['inside', 'three', 'pass', 'def', 'reb'] as const)[style]
    skill[k] = grade(skill[k] + 7)
  }
  const p = refresh({
    ...skill,
    uid,
    name: translated[name] ?? name,
    number,
    age,
    height,
    weight,
    pos: positions[pos],
    style,
    skin: 0,
    hair: 0,
    persona: index % 3,
    salary: 4,
    years: 1 + (index % 3),
    mood: 65,
    potential: '',
    overall: 0,
    signature: s && s.GP >= 12 && minutes >= 18 ? style : undefined,
  })
  p.salary = Math.round(clamp(3 + (p.overall - 67) * 0.62 + (pts >= 23 ? 3 : 0), 3, 23))
  return p
}
export function nba(historical = false): Team[] {
  const data = editions[Number(historical)]
  return (data.clubs as Club[]).map((club, id) => {
    const { code, name, en, division, conference } = club
    const choices = club.players.map((r, i) => ({ r, i, natural: roleIndex(r) }))
    const roleScore = ({ r, natural }: (typeof choices)[number], j: number) => {
      const s = r.stats
      return (
        (s?.MPG ?? (r.age <= 21 ? 11 : 4)) +
        (s?.PPG ?? 0) * 0.46 +
        (s?.GS ?? 0) * 0.045 +
        (j === 0 ? (s?.APG ?? 0) : 0) -
        Math.abs(natural - j) * 9
      )
    }
    // Allocate two units by minutes, box production and positional distance.
    // Each bit represents a filled position. Keep the best assignment, without reusing a player.
    function five() {
      const states = new Map([[0, { score: 0, unit: Array<number>(5).fill(-1) }]])
      choices.forEach((candidate, i) => {
        for (const [mask, { score, unit }] of [...states]) {
          positions.forEach((_, j) => {
            const next = mask | (1 << j)
            const total = score + roleScore(candidate, j)
            if (next === mask || total <= (states.get(next)?.score ?? -Infinity)) return
            const copy = unit.slice()
            copy[j] = i
            states.set(next, { score: total, unit: copy })
          })
        }
      })
      const indices = states.get(31)!.unit
      const result = indices.map((i, j) =>
        project(choices[i].r, idFor(data.edition, code, choices[i].i), j, choices[i].i),
      )
      for (const i of indices.sort((a, b) => b - a)) choices.splice(i, 1)
      return result
    }
    const players = uniqueNumbers([...five(), ...five()])
    const reserves = choices.map((o) => project(o.r, idFor(data.edition, code, o.i), o.natural, o.i))
    const base = teams[id % 8],
      strategy = strategies[id]
    const t = {
      ...base,
      edition: data.edition,
      code,
      name,
      en,
      conference,
      division,
      reserves,
      players,
      id,
      strategy,
      color: '#' + colors[id],
      shade: ['#27656d', '#35498e', '#954337', '#744785', '#973c53'][id % 5],
      kit: id % 3,
      badge: id,
      style: ['青年重建', '防守争冠', '跑轰提速', '球星驱动', '团队传导'][strategy],
      arena: code + ' · 主场',
      plan: {
        lineup: players.map((_, i) => i),
        offense: [0, 2, 1, 1, 0][strategy],
        defense: id % 3,
        tempo: [1, 0, 2, 1, 1][strategy],
      },
    }
    // Reserve headroom under the ten-player simulation budget.
    while (payroll(t) > cap - 6) players.reduce((a, b) => (a.salary >= b.salary ? a : b)).salary--
    return assess(t)
  })
}
