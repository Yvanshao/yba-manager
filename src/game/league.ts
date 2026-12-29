export const positions = ['PG', 'SG', 'SF', 'PF', 'C'] as const
export const offenses = ['均衡进攻', '外线投射', '内线强攻'] as const
export const defenses = ['人盯人', '扩防外线', '收缩禁区'] as const
export const tempos = ['稳扎稳打', '标准节奏', '快速推进'] as const
export type Plan = { lineup: number[]; offense: number; defense: number; tempo: number }
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export const skills = ['inside', 'three', 'pass', 'def', 'reb'] as const
export type Skill = (typeof skills)[number]
export const labels = ['终结', '三分', '组织', '防守', '篮板']
export const styles = ['突破手', '神射手', '组织核心', '防守尖兵', '篮板手']
export type Player = Record<Skill, number> & {
  debut?: number
  years?: number
  signature?: number
  uid: string
  name: string
  pos: (typeof positions)[number]
  age: number
  number: number
  overall: number
  potential: string
  height: number
  weight: number
  skin: number
  hair: number
  salary: number
  mood: number
  style: number
  persona: number
}
export type Team = {
  code?: string
  edition?: string
  conference?: string
  division?: string
  reserves?: Player[]
  strategy?: number
  id: number
  name: string
  en: string
  style: string
  arena: string
  color: string
  shade: string
  badge: number
  kit: number
  players: Player[]
  plan: Plan
  ratings: number[]
  overall: number
}
export const clamp = (n: number, low = 35, high = 99) => Math.max(low, Math.min(high, n))
export function best(p: Record<Skill, number>) {
  const a = skills.map((k) => p[k])
  return a.indexOf(Math.max(...a))
}
const clubs = [
  [
    '霓港闪电',
    'Neon Bolts',
    '闪电快攻',
    '#ffcf42',
    '#e56819',
    '霓港中心',
    '凌跃 沈一帆 韩霁 程岳 邢远 屈阳 冯野 路景舟 齐朔 魏川',
    0,
    0,
    2,
    [4, 6, 4, 0, 0],
  ],
  [
    '北境雪狼',
    'Frost Wolves',
    '铁血防守',
    '#74d7ff',
    '#346ddd',
    '极光馆',
    '周子骁 何见山 夏凛 熊松 陆北辰 汤楷 潘朗 卫嘉 许瀚 方锐',
    2,
    0,
    0,
    [0, -4, -1, 6, 3],
  ],
  [
    '赤城烈焰',
    'Ember Blaze',
    '外线火力',
    '#ff6250',
    '#b41935',
    '熔岩中心',
    '穆炎 叶时雨 魏峻 姚泽 章岚 宁谦 贺航 宋南星 邓峰 左航',
    1,
    1,
    1,
    [0, 8, 1, -3, -3],
  ],
  [
    '暮湾幻影',
    'Dusk Phantoms',
    '精准传导',
    '#bf91ff',
    '#7141dc',
    '暮湾体育馆',
    '简默 江屿 邬思成 郑骏 罗京 温柏 尹熙 夏洛川 乔羽 卓威',
    0,
    1,
    1,
    [1, 2, 6, -1, -2],
  ],
  [
    '松岭毒蛇',
    'Pine Vipers',
    '外线压迫',
    '#54edab',
    '#098468',
    '翠岭球馆',
    '吴嘉佑 梁拓 宋言 冉斌 刘修 韩哲 柯远 林语森 段尧 肖峥',
    1,
    1,
    2,
    [-3, 2, 1, 5, -2],
  ],
  [
    '沙洲猛虎',
    'Dune Tigers',
    '禁区强攻',
    '#ffa451',
    '#ca501e',
    '沙洲竞技场',
    '董承风 白曜 闵乐 樊征 蒋毅 汪琛 黄浦 朱炜 成非 高岩',
    2,
    2,
    0,
    [7, -5, -1, 1, 3],
  ],
  [
    '深海巨鲨',
    'Abyss Sharks',
    '篮板统治',
    '#669fff',
    '#314cc6',
    '深海中心',
    '杜启明 涂浩 林予恒 陆川平 钟森 严霄 田旭 彭镜 陈峰泽 萧乾',
    2,
    2,
    1,
    [3, -3, -3, 1, 7],
  ],
  [
    '樱岛武士',
    'Sakura Ronin',
    '攻守均衡',
    '#ff85b2',
    '#c52864',
    '樱岛球馆',
    '季尘 康明远 宋澈 李拓 秦川 许枫 谢安澜 唐昭 侯雨 孟然',
    0,
    0,
    1,
    [1, 1, 1, 1, 1],
  ],
] as const

const role = [
  [-4, 4, 10, -1, -11],
  [-2, 9, 3, 0, -8],
  [2, 3, 0, 2, 0],
  [7, -3, -3, 3, 7],
  [9, -10, -6, 4, 10],
]
const numbers = [7, 11, 23, 34, 55, 3, 9, 14, 21, 32]
export const teams: Team[] = clubs.map(
  ([name, en, style, color, shade, arena, names, offense, defense, tempo, bias], id) => {
    const rng = random(4512 + id * 101)
    const players = names.split(' ').map((name, i) => {
      const pos = i % 5
      const age = 19 + Math.floor(rng() * 15)
      const base = (i < 5 ? 76 : 66) + Math.floor(rng() * 6) + (pos === id % 5 ? 4 : 0)
      const [inside, three, pass, def, reb] = bias.map((bonus, k) =>
        Math.min(98, base + role[pos][k] + bonus + Math.floor(rng() * 11) - 5),
      )
      const overall = Math.round((inside + three + pass + def + reb) / 5)
      const ceiling = Math.min(99, overall + Math.max(0, 30 - age) + Math.floor(rng() * 7))
      const scout = ceiling + Math.round(rng() * 6) - 3
      const potential = scout >= 91 ? 'S' : scout >= 84 ? 'A' : scout >= 76 ? 'B' : 'C'
      return {
        name,
        pos: positions[pos],
        number: numbers[(i + id) % 10],
        age,
        inside,
        three,
        pass,
        def,
        reb,
        overall,
        potential,
        uid: 'y' + id + '-' + i,
        height: 183 + pos * 6 + ((i + id) % 5),
        weight: 78 + pos * 7 + id,
        hair: i % 3,
        skin: (i + id) % 4,
        mood: 60,
        salary: Math.max(3, overall - 66),
        persona: (id + i) % 3,
        style: best({ inside, three, pass, def, reb }),
      }
    })
    const avg = (
      key: 'inside' | 'three' | 'pass' | 'def' | 'reb' | 'overall',
      unit = players.slice(0, 5),
    ) => unit.reduce((v, p) => v + p[key], 0) / unit.length
    const ratings = [
      Math.round((avg('inside') + avg('three') + avg('pass')) / 3),
      Math.round(avg('def')),
      Math.round(avg('reb')),
    ]
    const plan: Plan = { lineup: players.map((_, i) => i), offense, defense, tempo }
    return {
      id,
      badge: id,
      kit: id % 3,
      name,
      en,
      style,
      color,
      shade,
      arena,
      players,
      plan,
      ratings,
      overall: Math.round(avg('overall', players)),
    }
  },
)
export function swap(plan: Plan, a: number, b: number): Plan {
  const lineup = [...plan.lineup]
  ;[lineup[a], lineup[b]] = [lineup[b], lineup[a]]
  return { ...plan, lineup }
}
