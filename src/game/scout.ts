import { skills, positions, clamp, labels, styles, type Player } from './league.ts'
import { prospect, refresh } from './people.ts'
import type { Total } from './season.ts'

export const defaultBio = {
  name: '',
  age: 19,
  height: 190,
  weight: 86,
  span: 195,
  hand: 0,
  skin: 1,
  hair: 0,
  position: 0,
  persona: 0,
  style: 0,
  focus: 0,
  speed: 5,
  jump: 5,
  strength: 5,
  energy: 5,
  shot: 5,
  drive: 5,
  handle: 5,
  vision: 5,
  stop: 5,
  board: 5,
  text: '',
}
export type Bio = typeof defaultBio
export const questions = {
  speed: '速度爆发',
  jump: '弹跳',
  strength: '力量',
  energy: '耐力',
  shot: '投射',
  drive: '突破',
  handle: '控球',
  vision: '组织',
  stop: '防守',
  board: '篮板',
}
export const badges = ['第一步', '接球即投', '视野开阔', '外线铁闸', '二次起跳']
export const routes = [
  '练习变向后的篮下终结',
  '练习无球绕掩护后接球投篮',
  '增加挡拆阅读和弱侧分球',
  '先练横移和补防站位',
  '强化卡位和二次起跳',
]

// Tiny local text classifier. Each prototype contains positive examples of one basketball skill.
// Chinese character bigrams avoid a runtime tokenizer and keep raw text in this tab.
const examples = [
  '持球突破 突破上篮 速度较快 喜欢主动进攻 强攻篮下 擅长切入 篮下终结 冲击禁区 扣篮 爆发力 快攻 推进 单打 变向',
  '投射能力 三分远投 投篮精准 中距离跳投 投手 投射稳定 外线投篮 接球就投 跑位出手 无球射手',
  '控球能力 传球组织 组织队友 喜欢传球 控场 节奏 助攻 串联 球场视野 突分 策应 运球分球',
  '防守尖兵 贴身防守 擅长抢断 追防 盖帽 协防 补防 护框 横移 盯人 防守积极',
  '抢篮板 篮板球 卡位 前场篮板 二次进攻 篮板积极 拼抢 篮下对抗',
]
function vector(text: string) {
  const keys = new Map<string, number>()
  for (const word of text.split(/\s+/))
    for (let i = 1; i < word.length; i++) {
      const key = word.slice(i - 1, i + 1)
      keys.set(key, (keys.get(key) ?? 0) + 1)
    }
  return keys
}
function norm(v: Map<string, number>) {
  return Math.hypot(...v.values()) || 1
}
const prototypes = examples.map(vector)
export function classify(text: string) {
  const scores = skills.map(() => 0)
  for (const clause of text.slice(0, 240).split(/[，。；、,.!！\n]|但是|不过/)) {
    const v = vector(clause)
    const sims = prototypes.map(
      (ref) => [...v].reduce((n, [word, w]) => n + w * (ref.get(word) ?? 0), 0) / (norm(v) * norm(ref)),
    )
    const i = sims.indexOf(Math.max(...sims))
    if (sims[i] < 0.034) continue
    const weak = /不太|不稳|不会|不擅长|不喜欢|较弱|很差|欠缺|不准|短板/.test(clause)
    scores[i] = clamp(scores[i] + (weak ? -4 : Math.ceil(sims[i] * 12)), -6, 6)
  }
  return scores
}
export function validSignals(x: unknown): x is number[] {
  return (
    Array.isArray(x) &&
    x.length === 5 &&
    Array.from(x).every((n) => Number.isInteger(n) && Math.abs(n) <= 6)
  )
}
export const budget = 365
export function validPoints(a: number[]) {
  return (
    a.length === 5 &&
    Array.from(a).every((x) => Number.isInteger(x) && x >= 48 && x <= 90) &&
    a.reduce((n, x) => n + x, 0) === budget
  )
}
function normalize(a: number[]) {
  const mean = a.reduce((x, y) => x + y, 0) / 5
  const pts = a.map((x) => clamp(Math.round(x - mean + budget / 5), 48, 90))
  let left = budget - pts.reduce((x, y) => x + y, 0)
  for (let i = 0; left !== 0; i = (i + 1) % 5) {
    const step = Math.sign(left)
    if (pts[i] + step >= 48 && pts[i] + step <= 90) {
      pts[i] += step
      left -= step
    }
  }
  return pts
}
export function analyze(b: Bio, model: (text: string) => unknown = classify) {
  let output: unknown
  try {
    output = model(b.text)
  } catch {
    output = null
  }
  const fallback = !validSignals(output)
  const signal = validSignals(output) ? output : [0, 0, 0, 0, 0]
  const raw = [
    1.7 * b.drive + 0.65 * b.speed + 0.4 * b.strength + 0.4 * b.jump + 0.4 * b.handle,
    2.2 * b.shot + 0.4 * b.energy + 0.8 * b.handle,
    2 * b.vision + 1.3 * b.handle + 0.25 * b.speed,
    1.8 * b.stop + 0.5 * b.strength + 0.5 * b.energy + 0.5 * b.speed + (b.span - 195) / 6,
    1.8 * b.board + 0.7 * b.jump + 0.7 * b.strength + (b.height + b.span - 390) / 6,
  ]
  const position = positions.indexOf(positions[b.position])
  const profile = prospect('Scout', position, b.style, b.height, b.weight, b.skin, b.hair)
  const points = normalize(
    raw.map((n, i) => n + signal[i] + profile[skills[i]] * 0.54 + (i === b.style ? 4 : 0)),
  )
  const grade = [
    points[2] + b.handle - (b.height - 190) * 0.32,
    points[1] + b.speed,
    points[3] + b.energy,
    points[0] + b.strength + (b.height - 200) * 0.4,
    points[4] + b.jump + (b.height - 200) * 0.52,
  ]
  return { fallback, signal, points, recommended: grade.indexOf(Math.max(...grade)) }
}
export function makePlayer(b: Bio, points: number[]) {
  if (!validPoints(points) || !positions[b.position] || !styles[b.style] || !skills[b.focus])
    throw Error('属性分配不符合新秀规则')
  const [inside, three, pass, def, reb] = points
  if (
    ![
      b.age,
      b.height,
      b.span,
      b.weight,
      b.hand,
      b.skin,
      b.hair,
      b.position,
      b.persona,
      b.style,
      b.focus,
      ...Object.keys(questions).map((k) => b[k as keyof typeof questions]),
    ].every(Number.isInteger) ||
    b.age < 18 ||
    b.age > 35 ||
    b.height < 160 ||
    b.height > 230 ||
    b.weight < 55 ||
    b.weight > 155 ||
    b.span < 150 ||
    b.span > 250 ||
    b.skin < 0 ||
    b.skin > 3 ||
    b.hair < 0 ||
    b.hair > 2 ||
    b.persona < 0 ||
    b.persona > 2 ||
    b.hand < 0 ||
    b.hand > 1 ||
    Object.keys(questions).some((k) => {
      const v = b[k as keyof typeof questions]
      return v < 1 || v > 10
    })
  )
    throw Error('请检查球员资料')
  const signature = points.indexOf(Math.max(...points))
  const p = prospect(
    b.name.trim().slice(0, 12) || 'Yvan',
    b.position,
    b.style,
    b.height,
    b.weight,
    b.skin,
    b.hair,
  )
  return refresh({
    ...p,
    age: b.age,
    persona: b.persona,
    inside,
    three,
    pass,
    def,
    reb,
    debut: 1,
    signature,
  })
}
// Independent editorial descriptors used for comparisons only. No commercial ratings.
const references = [
  ['德里克·罗斯', 'Derrick_Rose', '爆发突破', 191, 0, [10, 5, 7, 5, 4]],
  ['雷·阿伦', 'RayAllen20', '无球投射', 196, 1, [6, 10, 5, 6, 4]],
  ['史蒂夫·纳什', 'Steve_Nash', '挡拆组织', 191, 0, [5, 9, 10, 4, 3]],
  ['克里斯·保罗', 'Chris_Paul', '控场抢断', 183, 0, [6, 7, 10, 9, 4]],
  ['肖恩·马里昂', 'Shawn_Marion', '换防冲板', 201, 2, [7, 5, 4, 9, 9]],
  ['蒂姆·邓肯', 'Tim_Duncan', '低位策应', 211, 3, [9, 2, 7, 9, 9]],
  ['泰森·钱德勒', 'Tyson_Chandler', '护框顺下', 216, 4, [8, 1, 3, 9, 10]],
] as const
export function comparisons(p: Player, s?: Total) {
  const live = s
    ? [s.fga - s.tpa, s.tpa, s.ast * 2, s.blk + s.stl, s.reb].map((v) =>
        Math.min(4, (v / s.games) * 0.55),
      )
    : [0, 0, 0, 0, 0]
  const vector = skills.map((k, i) => clamp((p[k] - 50) / 4 + live[i] + (p.style === i ? 1 : 0), 1, 10))
  return references
    .map(([name, file, role, height, pos, target]) => {
      const gaps = target.map((n, i) => Math.abs(n - vector[i]))
      const similar = gaps.indexOf(Math.min(...gaps))
      const diff = gaps.indexOf(Math.max(...gaps))
      const score = Math.round(
        clamp(
          100 -
            2.3 * gaps.reduce((a, b) => a + b, 0) -
            Math.abs(p.height - height) * 0.34 -
            2 * Math.abs(positions.indexOf(p.pos) - pos),
          10,
          97,
        ),
      )
      return {
        name,
        role,
        score,
        similar: labels[similar],
        diff: labels[diff],
        route: routes[diff],
        url: 'https://commons.wikimedia.org/wiki/File:' + file + '.jpg',
      }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
}
