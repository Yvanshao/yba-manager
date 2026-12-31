import { type Arc, freshArc, arcAction, arcStep, arcBonus, twist, newScene } from './arc8.ts'
import { mentorCard, mentorReturn, mentorMove, mentorStep, mentorBonus } from './mentors8.ts'
import { retire, secondStep } from './second8.ts'
import {
  type Tour,
  newTour,
  firstUnit,
  fixture,
  home,
  market,
  seasonNo,
  summer,
  benchOffer,
  summerMove,
  seasonBreak,
  closeGame,
  summary,
} from './tour.ts'
import { lockerReply, personal, bulletin, resolve7, power, teamBonus, finish7 } from './rules7.ts'
import { lottery, roll as dice } from './draw.ts'
import {
  type Plot,
  emptyPlot,
  pitch,
  due,
  change,
  boost,
  intervention,
  guidance,
  newMate,
} from './odds.ts'
import { aftermath } from './aftermath.ts'
import { opening, routeEnding, route } from './routes.ts'
import {
  nbaLife,
  debutClub,
  gamePlan,
  offerCard,
  offers,
  opponent,
  matchupStar,
  scouting,
  starScene,
  followup,
} from './nba.ts'
import {
  type Relic,
  scene3,
  extra,
  forkCard,
  branch,
  debt,
  matchBonus,
  forkLead,
  careerEnd,
  voices3,
} from './forks.ts'
import {
  type Story,
  debut,
  nextScene,
  direct,
  scripted,
  world,
  prophecy,
  reaction,
  gameLead,
  advantage,
} from './director.ts'
import { random } from '../game/league.ts'
import { cards, type Effect, type Card, type Choice } from './cards.ts'

export const eras = [
  ['古典', '1964', '无三分线 · 远投只值两分'],
  ['黄金', '1986', '禁区肉搏 · 强突消耗更多体力'],
  ['现代', '2016', '空间篮球 · 空位三分更准'],
  ['未来', '2048', '极远弧线 · 超远出手可拿四分'],
]
export const origins = ['落选后卫', '街球场主', '豪门替补', '伤愈老将']
export const systems = [
  ['破晓协议', '你负责赢下位置，我负责把冷板凳锯了。', '加练或团队配合'],
  ['混沌来信', '把正常生活留给平行世界的你。', '夜场探索或打破常规'],
  ['明日档案', '我看过结局。你改得越多，我记得越少。', '研究比赛或拿下胜利'],
]
export const talents = [
  ['绝对球感', '摆脱盯防，突破更稳'],
  ['弹簧腿', '解锁起跳暴扣，提高冲筐命中率'],
  ['舞池重心', '能用舞步化解夜场危机'],
  ['无限续航', '体力消耗减半'],
  ['看台人脉', '媒体与经纪事件可用人脉干预'],
  ['超远准星', '提升远投命中率'],
  ['读秒视野', '队友接到你的传球后命中率提高'],
  ['未来记忆', '关键球命中更稳，改变历史后逐渐失准'],
  ['节奏欺诈师', '球感与舞步融合，破包夹时有优势'],
  ['全场火力', '耐力与准星融合，远投无视疲劳'],
]
export const names = { coach: '梁策', rival: '路野', agent: '林鹿', mascot: '大橘' }
export const people = ['coach', 'rival', 'agent', 'mascot'] as const
export const labels = {
  skill: '球技',
  health: '健康',
  mind: '心态',
  role: '队内地位',
  cash: '资金',
  fame: '声望',
  ...names,
}
export const length = 60
const counters = ['training', 'party', 'study', 'teamplay', 'rebellion'] as const
type NPC = (typeof people)[number]
type Values = Required<Effect>
export type Start = {
  edition?: 6 | 7 | 8
  story?: 2 | 3
  nba?: number
  previous?: string[]
  relic?: Relic
  seed: number
  name: string
  era: number
  origin: number
  system: number
}
export type Action =
  | 'relay'
  | 'mentor'
  | 'favor'
  | 'rescue'
  | 'decoy'
  | 'dash'
  | 'visit'
  | 'power'
  | 'hangup'
  | 'tandem'
  | 'copy'
  | 'inspect'
  | 'wait'
  | 'bargain'
  | 'contact'
  | 'resist'
  | 'left'
  | 'right'
  | 'special'
  | 'draw'
  | 'tactic'
  | 'invite'
  | 'audition'
  | 'buy'
  | 'rest'
  | 'retire'
  | 'legacy'
  | 'signature'
type Option = { choice: Choice; cost?: number; style?: 'drive' | 'long' | 'dish' | 'trick' }
export type Finish = {
  round?: string
  play: NonNullable<Option['style']>
  hit: boolean
  score: [number, number]
  overtime: boolean
  champion: boolean
  target?: string
  matchup?: { team: string; opponent: string; final: boolean }
  meeting?: { name: string; team: string; ally: boolean; style?: 'long' | 'dish' }
}
type Note = {
  chapter?: number
  finish?: Finish
  reaction?: string
  turn: number
  title: string
  choice: string
  result: string
  changes: string[]
}
export type Life = {
  arc?: Arc
  tour?: Tour
  plot?: Plot
  story?: Story
  start: Start
  turn: number
  era: number
  origin: number
  system: number
  age: number
  height: number
  team: string
  contract?: 'bench' | 'starter'
  v: Values
  memory: Record<NPC, string>
  log: Note[]
  moves: Action[]
  seen: string[]
  skills: number[]
  tickets: number
  focus: number
  level: number
  progress: number
  wins: number
  titles: number
  seasonWins: number
  flags: string[]
  achievements: string[]
  card: Card
  ending: string
}
const clamp = (n: number) => Math.max(0, Math.min(100, n))
const pick = <T>(arr: T[], roll: number) => arr[Math.floor(roll * arr.length)]
const flip = (s: Life, salt: number) =>
  s.plot
    ? dice(s.start.seed, s.turn, salt)
    : random(
        (s.start.seed ^ Math.imul(s.turn + 5, 0x9e3779b1) ^ Math.imul(salt, 0x85ebca6b)) >>> 0,
      )()
const add = (list: string[], value: string) => {
  if (!list.includes(value)) list.push(value)
}
export function personLabel(s: Life, key: NPC) {
  if (key === 'coach' && home(s)) return '教练组'
  if (key === 'coach' && s.story && (flag(s, 'mentor') || flag(s, 'motion'))) return '教练组'
  return names[key]
}
export const goal = (s: Life) => (s.plot ? Math.min(10, 2 + s.level) : 2)
export function year(s: Life) {
  if (s.tour) return seasonNo(s)
  return Math.floor(Math.min(s.turn, length - 1) / 12)
}
export function status(s: Life) {
  if (s.arc?.post) return s.arc.post.job ?? '已挂靴'
  return s.v.role >= 78 ? '球队核心' : s.v.role >= 55 ? '首发' : s.v.role >= 30 ? '轮换' : '替补'
}
const initial: Card = {
  id: 'start',
  title: '名单上没有你',
  face: 'coach',
  text: '梁策刚划掉你的名字。离名单封存还有十分钟，路野把球扔给你。身后的猫头吉祥物却喊出了你上一世的名字。',
  left: [
    '找路野单挑',
    { skill: 2, rival: 8, role: 7, health: -6, training: 1 },
    '你扛住了最后一次背打。路野替你把名字写了回去。',
  ],
  right: [
    '追上那只猫',
    { mascot: 20, study: 1, role: -3, mind: 8 },
    '大橘塞给你一张未来的门票。上面写着你的退役日期。',
  ],
}
export function birth(start: Start): Life {
  const rng = random(start.edition ? Math.floor(dice(start.seed, 0, 311) * 4294967296) : start.seed)
  const roll = (n: number) => Math.floor(rng() * n)
  const choose = (v: number, n: number) => (v === -1 ? roll(n) : v)
  const era = choose(start.era, 4),
    origin = choose(start.origin, 4),
    system = choose(start.system, 3)
  const v: Values = {
    skill: [49, 56, 53, 67][origin] + roll(8),
    health: (origin === 3 ? 47 : 75) + roll(17),
    mind: 53 + roll(21),
    fame: [5, 26, 13, 38][origin],
    role: [22, 18, 34, 42][origin],
    cash: [5, 11, 29, 43][origin] + roll(10),
    coach: 28 + roll(18),
    rival: 14 + roll(20),
    agent: 24 + roll(19),
    mascot: 18 + roll(20),
    training: 0,
    party: 0,
    study: 0,
    teamplay: 0,
    rebellion: 0,
  }
  const card = {
    ...initial,
    text:
      [
        '试训名单里，只有你的名字被划掉了。',
        '街头赛的录像被质疑造假，梁策不给你上场。',
        '老板的侄子抢走了你的轮换名额。',
        '体检报告上写着「不建议再打职业比赛」。',
      ][origin] + '路野把球扔给你，让你当场证明自己。身后的猫头吉祥物却喊出了你上一世的名字。',
  }
  const life: Life = {
    ...(start.edition === 8 ? { arc: freshArc() } : {}),
    ...(start.edition === 7 || start.edition === 8 ? { tour: newTour() } : {}),
    ...(start.edition ? { plot: emptyPlot() } : {}),
    ...(start.story ? { story: debut() } : {}),
    start,
    turn: 0,
    era,
    origin,
    system,
    age: (origin === 3 ? 31 : 18) + roll(4),
    height: (origin === 0 ? 178 : 188) + roll(15),
    team: debutClub(start, era, pick(['雾港飞鱼', '白川夜航', '山城烈风', '东洲彗星'], rng())),
    v,
    memory: {
      coach: '要你先证明防守。',
      rival: '把你当作下一个对手。',
      agent: '等你的第一段比赛录像。',
      mascot: '好像以前见过你。',
    },
    log: [],
    moves: [],
    seen: [],
    skills: [roll(8)],
    tickets: 1,
    focus: 2,
    level: 1,
    progress: 0,
    wins: 0,
    titles: 0,
    seasonWins: 0,
    flags: [],
    achievements: [],
    card: opening(start) ?? card,
    ending: '',
  }
  if (start.edition && route(start) === 'open') life.card = pitch(life, true)!
  return life
}
const secret: Card[] = [
  {
    id: 'ticket',
    face: 'mascot',
    title: '票根上的第二排字',
    text: '那张旧票在灯下现出一行小字。「替我签一份试训合同，我告诉你上一次是怎么输的。」大橘已经在申请表按下爪印。',
    left: [
      '替猫报名',
      { mascot: 23, coach: -8, rebellion: 1 },
      '梁策给了它十分钟。你多了一个会投篮的竞争者。',
    ],
    right: [
      '只问那场球',
      { study: 1, skill: 3, mascot: -8 },
      '你记下了对方的战术。大橘收回门票，撕得很慢。',
    ],
  },
  {
    id: 'contract',
    face: 'coach',
    title: '一人一猫，一个位置',
    text: '大橘的试训命中率超过了你。梁策提出共用一个轮换名额，林鹿把一份双人合同推过来。',
    left: [
      '签双人合同',
      { role: -10, mascot: 20, teamplay: 1 },
      '你分出半个位置，也多了一个能在决胜球接你传球的队友。',
    ],
    right: [
      '要求公平单挑',
      { health: -9, skill: 4, role: 7, mascot: -16 },
      '你赢下位置。大橘把合影剪成了两半。',
    ],
  },
  {
    id: 'presscat',
    face: 'agent',
    title: '赛后采访只给猫',
    text: '报纸把胜利归给大橘。林鹿说现在只要愿意穿上同款头套，你们的代言就有着落。',
    left: [
      '戴上备用猫头',
      { cash: 18, fame: 12, mind: -5, mascot: 8 },
      '第二天，孩子们穿着你的号码，戴着它的耳朵。',
    ],
    right: [
      '公布配合手册',
      { teamplay: 1, coach: 9, skill: 2 },
      '联盟开始研究人猫挡拆。你第一次收到了执教邀请。',
    ],
  },
  {
    id: 'dance',
    face: 'night',
    title: '脚踝没有撒谎',
    text: '你又一次在舞池打烊后留下。清洁工关掉音乐，用拖把守住你的突破路线。这是他失传的交叉步。',
    left: [
      '学到天亮',
      { party: 1, health: -12, skill: 3 },
      '你学会在拍子之间变向。下一次防守者先动了。',
    ],
    right: [
      '给他租间舞房',
      { cash: -8, fame: 9, agent: 10 },
      '舞房挂上你的名字。林鹿说，场外的第一笔生意开张了。',
    ],
  },
  {
    id: 'dance2',
    face: 'night',
    title: '违例还是舞步',
    text: '裁判组第一次逐帧检查你的脚步。路野主动要求出庭示范，他在等你点头。',
    left: [
      '和路野一起演示',
      { rival: 15, fame: 16, teamplay: 1 },
      '两个人跳完了整套动作。裁判承认中枢脚没动。',
    ],
    right: [
      '保密，接受禁赛',
      { role: -8, skill: 3, mind: 9 },
      '你没有交出秘密，下一周都在关门训练。',
    ],
  },
  {
    id: 'rivalry',
    face: 'rival',
    title: '抽屉里的战术本',
    text: '路野把你们每次交手都画了下来。他说自己也梦见过另一种人生。封底是一张联合训练邀请。',
    left: [
      '一起拆解弱点',
      { study: 1, skill: 4, rival: 13, health: -6 },
      '他开始为你挡人。紧要关头可以把最后一攻交给他。',
    ],
    right: [
      '拿走最后一页',
      { rebellion: 1, rival: -20, skill: 5 },
      '你偷走了他最得意的招式，也失去了搭档。',
    ],
  },
  {
    id: 'revolt',
    face: 'system',
    title: '系统申请辞职',
    text: '第三次改写安排后，系统发来一封辞职信。下方的小字写着「挽留费可议」。',
    left: ['批准离职', { mind: 18, rebellion: 1 }, '任务奖励停止了。你的技能还在，接下来靠自己。'],
    right: [
      '让它当助教',
      { study: 1, coach: -7 },
      '系统不再装神，开始兢兢业业给你剪录像。获得两张技能券。',
    ],
  },
  {
    id: 'hurt',
    face: 'team',
    title: '最后一卷绷带',
    text: '队医把护膝收了起来。你可以休息，也可以赌一把康复师的新疗法。',
    left: ['休息到复查', { health: 32, role: -7, mind: 6 }, '椅子坐得有点凉，膝盖第一次没疼。'],
    right: ['预约私人康复', { cash: -8, health: 38, agent: 3 }, '你重新起跳，脚下的地板很结实。'],
  },
  {
    id: 'phone',
    face: 'agent',
    title: '两份相反的邀请',
    text: '林鹿把两份合同铺在地上。冠军队只给替补，却有最好的陪练。垫底队愿意让你直接打首发。',
    left: [
      '去强队当替补',
      { role: -18, skill: 5, agent: 12 },
      '冠军戒指在别人手上。你决定从替补席靠近它。',
    ],
    right: [
      '给弱队当队长',
      { role: 24, fame: 9, coach: 8 },
      '更衣室里最靠窗的柜子给了你，全队也在等你拿主意。',
    ],
  },
  {
    id: 'glitch',
    face: 'system',
    title: '今天禁止运球',
    text: '睡醒后所有人坚称篮球不能落地。你翻遍了规则书，只有自己还记得那种声音。',
    left: [
      '发明运球',
      { rebellion: 1, fame: 17, coach: -8 },
      '球落地弹了回来。全馆起立，联盟连夜成立运球委员会。',
    ],
    right: [
      '训练空中接力',
      { skill: 4, teamplay: 1, coach: 9 },
      '球在五个人手里流转。直到决赛日，联盟仍然禁止带球跑。',
    ],
  },
  {
    id: 'coachChange',
    face: 'coach',
    title: '教练席换了人',
    text: '梁策下课。临时教练把你的持球战术全部划掉，要求你只做掩护。梁策发来一条没有署名的告别短信。',
    left: [
      '改练无球',
      { teamplay: 1, skill: 2, role: 9, coach: -6 },
      '你适应了新体系，队友会更积极地回传。',
    ],
    right: [
      '向管理层请愿',
      { rebellion: 1, role: -9, coach: 18 },
      '梁策成为私人教练。更衣室的空气有点冷。',
    ],
  },
]

function flag(s: Life, f: string) {
  return s.flags.includes(f)
}
export function gameContext(s: Life) {
  const big = s.turn % 12 === 11
  const final = big && (s.tour ? s.tour.season.phase === '总决赛' : s.seasonWins >= 1)
  const lastDuel =
    nbaLife(s) && s.turn % 12 === 7
      ? s.log.find((l) => l.turn === s.turn - 12 && l.finish)?.finish
      : undefined
  const learned =
    lastDuel?.hit && (!s.tour || lastDuel.matchup?.opponent === opponent(s, false))
      ? lastDuel.play === 'long'
        ? '扑防外线'
        : lastDuel.play === 'dish'
          ? '封锁传球路线'
          : '收缩禁区'
      : undefined
  const defender = matchupStar(s, final)
  const defense =
    learned ??
    (defender && flip(s, 1828) < 0.34
      ? { drive: '收缩禁区', long: '扑防外线', dish: '包夹持球人' }[defender.style]
      : undefined) ??
    pick(['包夹持球人', '收缩禁区', '扑防外线', '换防慢了一拍'], flip(s, 17))
  const down = pick(s.era === 0 ? [0, 1, 2] : [0, 1, 2, 2, 3], flip(s, 32))
  const shot = s.era === 0 ? 2 : s.era === 3 ? 4 : 3
  const plan = gamePlan(s)
  const receiver =
    plan?.ally &&
    plan.style === 'dish' &&
    (s.era === 0 ||
      [
        '斯蒂芬·库里',
        '拉里·伯德',
        '凯文·杜兰特',
        '詹姆斯·哈登',
        '科怀·伦纳德',
        '勒布朗·詹姆斯',
        '迈克尔·乔丹',
        '科比·布莱恩特',
      ].includes(plan.name))
  const teammate =
    (s.tour && home(s) && !newMate(s) && !flag(s, 'duo') && s.story?.bond !== 'promise'
      ? firstUnit(s)
      : undefined) ??
    newMate(s) ??
    (s.story?.bond === 'promise'
      ? world(s).mate
      : flag(s, 'duo')
        ? '大橘'
        : flag(s, 'friends')
          ? '路野'
          : receiver
            ? plan.name
            : s.story && ['partner', 'sold'].includes(s.story.bond)
              ? world(s).mate
              : '队友阿远')
  const open =
    lastDuel?.hit && lastDuel.play === 'dish'
      ? false
      : (flag(s, 'motion') && flip(s, 93) < 0.23) || defense === '包夹持球人' || flip(s, 72) < 0.28
  const score = 72 + Math.floor(flip(s, 29) * 32)
  return { final, big, defense, down, shot, teammate, open, score, learned, defender }
}
function match(s: Life): Card {
  const { final, big, defense, down, shot, teammate, open, score, learned, defender } =
    gameContext(s)
  return {
    id: 'game',
    ...(s.arc && home(s)?.players.includes(teammate) ? { star8: teammate } : {}),
    face: 'game',
    title: s.tour
      ? (s.turn % 12 === 3
          ? '揭幕战'
          : s.turn % 12 === 7
            ? '季后赛门票'
            : s.turn % 12 === 9
              ? '分区决赛'
              : nbaLife(s)
                ? 'NBA 总决赛'
                : '冠军之夜') + (nbaLife(s) ? ' · ' + opponent(s, final) : '')
      : nbaLife(s)
        ? (final
            ? 'NBA 总决赛'
            : big
              ? '赛季收官战'
              : s.turn % 12 === 7
                ? '季后赛门票'
                : '揭幕战') +
          ' · ' +
          opponent(s, final)
        : s.start.story === 3 && s.turn === 35 && flag(s, 'back')
          ? final
            ? '复出争冠战'
            : '复出保级战'
          : final
            ? '冠军之夜'
            : big
              ? '保级生死战'
              : s.turn % 12 === 7
                ? '季后赛门票'
                : '揭幕战',
    text:
      (s.arc?.grudge && s.turn % 12 === 3 && s.seen.includes('reunion8')
        ? flag(s, 'revengePass')
          ? '旧主重逢 · 分球取胜。'
          : '旧主重逢 · 亲自得分取胜。'
        : '') +
      (s.tour?.wager === 'lead'
        ? '主攻赌约，自己得分还得赢。'
        : s.tour?.wager === 'relay'
          ? '分球兑现约定。'
          : '') +
      (s.tour?.call
        ? '合练 · ' + { drive: '攻筐', long: '远投', dish: '分球' }[s.tour.call] + '有利。'
        : '') +
      (learned ? '对手看过你上季门票战的得分录像。' : '') +
      (s.plot && final && s.titles ? '对手拆过你夺冠的每一球。' : '') +
      guidance(s) +
      scouting(s) +
      (s.start.story === 3 ? forkLead(s) : '') +
      (s.story ? gameLead(s) : '') +
      score +
      ' 比 ' +
      (score + down) +
      '，还剩 ' +
      (5 + Math.floor(flip(s, 36) * 12) + Number(down > 0 && flag(s, 'second'))) +
      ' 秒。' +
      (defender ? defender.name + '示意' : '对手') +
      defense +
      '，' +
      teammate +
      (open ? '在底角无人盯防。' : '被贴身盯住。') +
      (s.era === 0
        ? '这个年代没有三分。'
        : s.era === 3
          ? '越过远弧能拿四分。'
          : '你站在三分线外。'),
    left: [
      flag(s, 'noBounce')
        ? '空中接力 · 2 分'
        : s.skills.includes(1)
          ? '起跳暴扣 · 2 分'
          : '杀进禁区 · 2 分',
      {},
      '',
    ],
    right: ['后撤远投 · ' + shot + ' 分', {}, ''],
  }
}
function deal(s: Life): Card {
  if (!s.plot && nbaLife(s) && !s.story?.suspended) {
    const day = s.turn % 12,
      season = year(s)
    const slot =
      season === 0
        ? s.start.previous?.length && s.seen[0] !== 'start'
          ? 1
          : 2
        : (s.start.seed >>> season) % 3
    const met = s.seen.slice(season * 12).includes('nbaStar')
    if (!met && day >= slot && day <= 2 && (season % 2 === 0 || s.v.role >= 60)) return starScene(s)
  }
  if (s.tour) {
    const day = s.turn % 12
    if (day === 3 && s.tour.rehab)
      return {
        id: 'rehab7',
        face: 'coach',
        title: '揭幕战 · 看台上的球衣',
        text: '队医没放行。十场常规赛由队友代打，你能做什么？',
        left: [
          '坐到教练身旁',
          { study: 2, coach: 5 },
          '你盯住了对手的换防。复出时可以用这套分球。',
        ],
        right: ['完成康复计划', { health: 17 }, '你走下看台。这次膝盖没有响。'],
      }
    if (fixture(s) && !(s.turn === 31 && flag(s, 'leave'))) return match(s)
    if (day === 11) return summer(s)
    if (day === 0 && s.tour.history.at(-1)?.exit?.includes('总')) return market(s)
  }
  if (s.start.story === 3) {
    const fork = scene3(s, flip(s, 872))
    if (fork) return fork
  }
  if (!s.tour && s.turn % 4 === 3) return match(s)
  const { v, seen } = s
  if (s.turn === 56 && flag(s, 'ticket'))
    return {
      id: 'deadline',
      title: '那张门票，今天到期',
      face: 'mascot',
      text: s.story
        ? prophecy(s)
        : '还记得试训那天，大橘给你的门票吗？票上印的退役日期就是今天。更离谱的是，背面还有你上一世的亲笔签名。',
      left: [
        '把票撕了，继续打',
        { role: 8, mind: 10, rebellion: 1 },
        '你第一次没照旧剧本走。看台上的另一个你起身鼓掌。',
      ],
      right: [
        '改签为球员兼教练',
        { coach: 14, study: 1, role: -7 },
        s.tour
          ? '你在退役申请上多添了四个字。往后由你来画战术。'
          : '你在退役申请上多添了四个字。最后一战，由你来画战术。',
      ],
    }
  if (s.tour && !s.story?.suspended) {
    const card = bulletin(s)
    if (card) {
      if (s.arc && ['unit7', 'captain7'].includes(card.id)) {
        // A booked meeting always checks the available teachers. Otherwise some rookies
        // must earn access first. Short veteran windows must not be missed.
        const lesson = mentorCard(s)
        if (
          lesson &&
          (s.tour.booked ||
            year(s) > 0 ||
            ['mentorDuncan', 'mentorDurant'].includes(lesson.id) ||
            dice(s.start.seed, 0, 2999) < 0.53)
        )
          return lesson
      }
      return card
    }
    if (s.arc) {
      const extra = mentorReturn(s) ?? twist(s)
      if (extra) return extra
    }
  }
  if (s.plot && !s.story?.suspended) {
    const resolve = due(s)
    if (resolve) return resolve
  }
  if (s.story) {
    const continuation = nextScene(s, flip(s, 515))
    if (continuation) return continuation
  }
  if (s.plot) {
    const day = s.turn % 12
    if (
      !s.tour &&
      nbaLife(s) &&
      day < 3 &&
      !s.seen.slice(year(s) * 12).includes('nbaStar') &&
      flip(s, 110) < (s.v.role >= 55 ? 0.32 : 0.18)
    )
      return starScene(s)
    const opportunity = pitch(s)
    if (opportunity) return opportunity
  }
  const rules: Record<string, boolean> = {
    ticket: flag(s, 'ticket') && s.turn >= 2,
    contract: flag(s, 'trial') && s.turn >= 5,
    presscat: s.story ? flag(s, 'catWin') : flag(s, 'duo') && s.wins >= 1,
    dance: v.party >= (s.plot ? 3 : 2),
    dance2: flag(s, 'dancer') && v.skill > 55,
    rivalry: v.rival >= 57,
    revolt: (!s.plot || !flag(s, 'quit')) && v.rebellion >= (s.plot ? 4 : 3),
    hurt: v.health < 29,
    phone:
      !s.tour &&
      !(nbaLife(s) && s.turn % 12 < 3) &&
      !(flag(s, 'leave') && !flag(s, 'back')) &&
      s.turn > 10 &&
      v.agent >= 42,
    glitch: s.turn > 7 && flip(s, 303) < (s.story ? 0.009 : 0.045),
    coachChange:
      !home(s) &&
      !s.story?.pending.some((t) => t.id === 'lesson' || t.id === 'board') &&
      s.turn >= 24 &&
      (v.coach < 45 || s.wins < 4),
  }
  const unlocked = secret.filter((c) => rules[c.id] && !seen.includes(c.id))
  if (unlocked.length && (!secret.some((c) => c.id === seen.at(-1)) || flip(s, 86) > 0.65)) {
    const c = offerCard(s, pick(unlocked, flip(s, 2)))
    return s.plot && s.era < 2 && c.id === 'coachChange'
      ? { ...c, text: c.text.replace('发来一条没有署名的告别短信', '托人送来一封没有署名的告别信') }
      : c
  }
  const catDays = ['catpaw', 'flag', 'seam', 'fanmail', 'livecam']
  if (
    s.plot &&
    s.turn >= 10 &&
    v.mascot >= 25 &&
    !s.start.previous?.some((k) => catDays.includes(k)) &&
    !seen.some((k) => catDays.includes(k) || k === 'start') &&
    flip(s, 613) < 0.0025
  ) {
    return pick(
      cards.filter((c) => catDays.includes(c.id) && (!c.eras || c.eras.includes(s.era))),
      flip(s, 614),
    )
  }
  const eligible = cards.filter(
    (c) =>
      (!s.plot || !catDays.includes(c.id)) &&
      (s.plot || s.start.story !== 3 || c.id !== 'gravity') &&
      (!s.story || c.id !== 'bath' || s.story.lastWin) &&
      (!c.eras || c.eras.includes(s.era)) &&
      !seen.slice(-12).includes(c.id),
  )
  const fresh = eligible.filter((c) => !seen.includes(c.id))
  const unseen = s.start.previous ? fresh.filter((c) => !s.start.previous!.includes(c.id)) : []
  if (s.start.previous && (!unseen.length || s.seen.at(-1) === 'game')) {
    const consequence = aftermath(s)
    if (consequence) return consequence
  }
  const options = unseen.length ? unseen : fresh.length ? fresh : eligible
  const drawn = s.plot
    ? lottery(
        options,
        (c) =>
          1 +
          (c.eras ? 3 : 0) +
          (c.face === ['coach', 'street', 'team', 'agent'][s.origin] ? 1.4 : 0) +
          (c.face === s.card.face ? -0.8 : 0) +
          (c.face === 'night' && s.system === 1 ? 1.4 : 0),
        flip(s, 8),
      )!
    : pick(options, flip(s, 8))
  if (s.arc && home(s) && ['chalk', 'train', 'fold', 'map'].includes(drawn.id)) {
    const coach = home(s)!.coach
    const local = (c: Choice): Choice => [
      c[0].replaceAll('梁策', coach),
      c[1],
      c[2].replaceAll('梁策', coach),
    ]
    return {
      ...drawn,
      text: drawn.text.replaceAll('梁策', coach),
      left: local(drawn.left),
      right: local(drawn.right),
    }
  }
  if (s.story && (flag(s, 'motion') || flag(s, 'mentor'))) {
    const update = (option: Choice): Choice => [
      option[0].replaceAll('梁策', '新教练'),
      option[1],
      option[2].replaceAll('梁策', '新教练'),
    ]
    return {
      ...drawn,
      text: drawn.text.replaceAll('梁策', '新教练'),
      left: update(drawn.left),
      right: update(drawn.right),
    }
  }
  if (drawn.face === 'coach' && (flag(s, 'motion') || flag(s, 'mentor')))
    return {
      ...drawn,
      text: drawn.text.replaceAll('梁策', '新教练'),
      left: [drawn.left[0], drawn.left[1], drawn.left[2].replaceAll('梁策', '新教练')],
      right: [drawn.right[0], drawn.right[1], drawn.right[2].replaceAll('梁策', '新教练')],
    }
  return drawn
}
const option = (text: string, e: Effect, result: string, cost = 0): Option => ({
  choice: [text, e, result],
  cost,
})
export function special(s: Life): Option | undefined {
  if (newScene(s)) return
  const { v, card, skills } = s
  if (s.tour && card.id === 'market7') return { choice: benchOffer }
  if (personal(s)) return
  if (card.settle) return
  if (card.pitch) {
    const c = intervention(s, 'special')
    return c ? { choice: c, cost: 1 } : undefined
  }
  if (card.id === 'game') {
    const { teammate } = gameContext(s)
    return {
      choice: ['分球给' + teammate + ' · ' + gameContext(s).shot + ' 分', {}, ''],
      style: 'dish',
    }
  }
  if (card.id === 'nbaStar' || forkCard(s) || (s.story && scripted(card.id))) return
  if (card.id === 'start')
    return option(
      '倒转十分钟，抢先入场',
      { role: 12, study: 1, coach: 8 },
      '你在试训开始前就站到了场上。梁策没法抹掉你的得分。',
      1,
    )
  if (card.id === 'contract' && v.mascot >= 60)
    return option(
      '请大橘改打中锋',
      { mascot: 8, coach: 8, role: 9 },
      '你们在训练中跑出了人猫挡拆。两份合同都获批。',
      1,
    )
  if (card.id === 'contract') return
  if (card.face === 'night' && skills.includes(2))
    return option(
      '舞池重心 · 现场教课',
      { party: 1, cash: 8, fame: 9 },
      '你把脚步变成了一份兼职。',
      1,
    )
  if (
    ['team', 'coach', 'rival', 'street'].includes(card.face) &&
    (skills.includes(0) || skills.includes(1))
  )
    return option(
      '用招牌动作赢下一对一',
      { health: -3, role: 7, skill: 2, rival: 5 },
      '回合只用了三秒。有人开始模仿你的动作。',
      1,
    )
  if (card.face === 'agent' && (skills.includes(4) || v.agent >= 52))
    return option('请林鹿重新谈判', { cash: 10, fame: 6, agent: 4 }, '林鹿谈下了保底分成。', 1)
  if (card.face === 'coach' && v.coach >= 52 && !flag(s, 'motion') && !flag(s, 'mentor'))
    return option(
      '让梁策替你担保',
      { role: 10, coach: -4 },
      '他为你留了一个位置，这份人情迟早要还。',
    )
  if (s.focus > 0 && !flag(s, 'quit') && !major(s))
    return option(
      '命运干预 · 抽身加练',
      { training: 1, health: 5, skill: 2, mind: 5 },
      '世界继续喧哗。你独占了一整晚的球馆。',
      1,
    )
}
// Only known intents reach the rules engine. Input is never executed or saved.
export function interpret(text: string): Action | undefined {
  if (/作弊|无限|修改|属性|数值|拉满|直接夺冠|\d/.test(text)) return
  if (/传承|绝招|手记/.test(text)) return 'mentor'
  if (/接力|回头传/.test(text)) return 'relay'
  if (/起跑|百米/.test(text)) return 'dash'
  if (/暗号|反切/.test(text)) return 'decoy'
  if (/补投|失手回收/.test(text)) return 'rescue'
  if (/兑现人情/.test(text)) return 'favor'
  if (/正式退役|挂靴|结束生涯/.test(text)) return 'hangup'
  if (/约球星|找球星|队内合练|拜师|找队友/.test(text)) return 'visit'
  if (/查证|调查|寻找证据|研究线索/.test(text)) return 'inspect'
  if (/还价|谈判|保底/.test(text)) return 'bargain'
  if (/观望|等等|不干预|不表态/.test(text)) return 'wait'
  if (/找熟人|人脉|搭桥|托人/.test(text)) return 'contact'
  if (/拒绝系统|关闭系统/.test(text)) return 'resist'
  if (/吉祥物|大橘|猫头/.test(text) && /试训|入队|签|训练/.test(text)) return 'audition'
  if (/路野|宿敌/.test(text) && /训练|练球|加练|一起/.test(text)) return 'invite'
  if (/五外|战术|空间|跑位/.test(text)) return 'tactic'
  if (/收购|投资|入股/.test(text)) return 'buy'
  if (/假退役/.test(text)) return 'retire'
  if (/休息|睡觉|理疗/.test(text)) return 'rest'
}
function initiative(s: Life, act: Action): Option | undefined {
  const v = s.v
  if (s.card.id === 'game') {
    if (act === 'tactic') return { choice: ['临场拉开空间', {}, ''], style: 'trick', cost: 1 }
    return
  }
  if (s.card.id === 'nbaStar' || (s.story && scripted(s.card.id))) return
  if (act === 'audition' && !flag(s, 'trial') && !s.seen.includes('contract'))
    return option(
      '邀请大橘试训',
      { mascot: 12, coach: -5, rebellion: 1 },
      v.mascot >= 30
        ? '申请表已交。猫头套的尺寸也写上了。'
        : '大橘还不信任你。不过它记住了你的邀请。',
    )
  if (act === 'invite')
    return option(
      '约宿敌加练',
      { training: 1, health: -8, skill: v.rival >= 40 ? 3 : 1, rival: 9 },
      v.rival >= 40
        ? '路野带来了他的私教。你们练到闭馆。'
        : '路野拒绝了。你独自练完，他在门口看了很久。',
    )
  if (act === 'tactic')
    return option(
      '向教练提议五外',
      { study: 1, coach: 5, role: v.coach >= 45 ? 6 : -2 },
      v.coach >= 45
        ? '球队采纳了新战术。此后冲击篮筐的空间更大。'
        : '教练觉得你资历太浅，让你先画十套战术。',
    )
  if (act === 'buy' && !flag(s, 'owner'))
    return option(
      '尝试入股球馆',
      v.cash >= 50 && v.agent >= 40 ? { cash: -50, fame: 15, agent: 9 } : { study: 1, agent: 4 },
      v.cash >= 50 && v.agent >= 40
        ? '你成了球馆小股东，每季获得分红。'
        : '林鹿没能拿到许可。需要 50 万和 40 点经纪人信任。',
    )
  if (act === 'rest')
    return option(
      '主动休整',
      { health: 15, mind: 8, role: -5 },
      '身体缓过来了，替补也在争取你的时间。',
    )
  if (act === 'retire' && !flag(s, 'retire'))
    return option(
      '宣布假退役',
      { fame: 15, role: -14, agent: -8, rebellion: 1 },
      '全城都记住了你。球队也真的找到了替代者。',
    )
}
export function choices(s: Life, act: Action): Option | undefined {
  if (s.arc) {
    if (act === 'mentor') return mentorMove(s)
    const extra = arcAction(s, act)
    if (extra) return extra
    if (newScene(s)) return act === 'left' || act === 'right' ? { choice: s.card[act] } : undefined
  }
  if (s.tour) {
    if (act === 'power' || act === 'copy' || act === 'tandem') return power(s, act)
    if (act === 'hangup' && s.card.id === 'market7')
      return option(
        s.arc ? '挂靴 · 选择下一段人生' : '正式退役 · 立即结束本世',
        {},
        '你在球员通道停了一会儿，把更衣柜钥匙还给了领队。',
      )
    if (personal(s))
      return act === 'left' || act === 'right'
        ? { choice: s.card[act] }
        : act === 'special'
          ? special(s)
          : undefined
    if (
      act === 'visit' &&
      home(s) &&
      [0, 1, 4, 5].includes(s.turn % 12) &&
      !s.tour.wager &&
      !s.tour.booked &&
      !s.tour.season.exit &&
      s.card.id !== 'game' &&
      !s.card.pitch &&
      !s.card.settle &&
      !forkCard(s) &&
      !scripted(s.card.id) &&
      s.card.id !== 'deadline' &&
      s.turn % 12 < 7
    )
      return option(
        '约' + firstUnit(s) + '合练',
        { teamplay: 1, health: -3 },
        '你提前留了半场。下一次有空档时，队友会带上战术板。',
        1,
      )
  }
  if (s.card.settle) return act === 'left' || act === 'right' ? { choice: s.card[act] } : undefined
  if (s.card.pitch && act !== 'left' && act !== 'right' && act !== 'special') {
    const c = intervention(s, act)
    return c ? { choice: c } : undefined
  }
  if (act === 'legacy' || act === 'signature') return extra(s, act)
  if (act === 'special') return special(s)
  if (forkCard(s)) {
    if (act !== 'left' && act !== 'right') return
    return { choice: s.card[act], cost: s.card.id === 'invoice' && act === 'left' ? 2 : 0 }
  }
  if (act === 'left' || act === 'right')
    return {
      choice: s.card[act],
      style: s.card.id === 'game' ? (act === 'left' ? 'drive' : 'long') : undefined,
    }
  return initiative(s, act)
}
export function blocked(s: Life, act: Action) {
  if (s.ending) return '这一世已经结束'
  if (act === 'draw' && s.arc?.post) return '退役后不再抽取球员技能'
  if (act === 'draw') return s.tickets < 1 ? '没有技能券' : ''
  if (debt(s) && s.card.id === 'game' && (act === 'left' || act === 'tactic')) return '突破已抵押'
  const o = choices(s, act)
  if (!o)
    return s.card.id === 'game'
      ? '决胜球可尝试输入「拉开空间打五外」。'
      : s.story && scripted(s.card.id)
        ? '这一幕需要当面回应，请选卡片上的行动。'
        : '当前处境无法执行，试试其他行动。'
  if ((o.cost ?? 0) > s.focus) return '命运点不足'
  if (s.v.cash + (o.choice[1].cash ?? 0) < 0) return '资金不足'
  return ''
}
function learn(s: Life, id: number, notes: string[]) {
  if (!s.skills.includes(id)) {
    s.skills.push(id)
    notes.push('领悟「' + talents[id][0] + '」')
  }
  if (s.skills.includes(0) && s.skills.includes(2) && !s.skills.includes(8)) learn(s, 8, notes)
  if (s.skills.includes(3) && s.skills.includes(5) && !s.skills.includes(9)) learn(s, 9, notes)
}
function play(
  s: Life,
  action: Action,
  style: NonNullable<Option['style']>,
  notes: string[],
): { choice: Choice; finish: Finish } {
  const { defense, score, down, shot, open, teammate, final, big } = gameContext(s)
  const pass = style === 'dish',
    long = style === 'long' || pass,
    trick = style === 'trick'
  const has = (id: number) => s.skills.includes(id)
  const points = long ? shot : 2
  const pressure = defense === '包夹持球人'
  const fit = pass
    ? open
      ? 0.25
      : -0.16
    : long
      ? defense === '收缩禁区'
        ? 0.17
        : defense === '扑防外线'
          ? -0.2
          : 0
      : defense === '收缩禁区'
        ? -0.19
        : 0.1
  const talent = pass
    ? (has(6) ? 0.14 : 0) +
      ((flag(s, 'duo') || flag(s, 'friends')) && s.story?.bond !== 'promise' ? 0.09 : 0)
    : long
      ? (has(5) ? 0.16 : 0) + (has(9) ? 0.1 : 0)
      : (has(0) ? 0.08 : 0) + (has(1) ? 0.12 : 0) + (has(8) ? 0.14 : 0)
  const chance =
    (long ? 0.38 : 0.57) +
    fit +
    Math.min(0.2, talent) +
    (s.v.skill - 60) * 0.003 +
    (s.v.mind - 55) * 0.0015 +
    (s.v.role - 40) * 0.001 -
    (s.v.health < 30 && !(has(9) && long) ? 0.12 : 0) +
    (pressure && !pass && !trick && !(has(8) && !long) ? -0.19 : 0) +
    (long && s.era === 2 ? 0.055 : long && s.era === 3 ? -0.05 : 0) +
    (flag(s, 'space') && !long ? 0.08 : 0) +
    (has(7) ? Math.max(0, 0.12 - s.flags.length * 0.012) : 0) +
    (trick ? (s.v.coach >= 45 ? 0.13 : -0.14) : 0)
  const meeting = gamePlan(s)
  if (meeting?.style === style) notes.push(meeting.name + ' · 赛前演练生效')
  const adjustment =
    (s.arc ? mentorBonus(s, action, style, notes) + arcBonus(s, action, defense, notes) : 0) +
    teamBonus(s, action, style, notes) -
    ((matchupStar(s, final)?.strength ?? 3) - 3) * 0.018 +
    boost(s, style, down, notes) +
    (meeting?.style === style ? 0.12 : 0) +
    (s.start.story === 3 ? matchBonus(s, action, style, notes) : 0) +
    (s.story ? advantage(s, style, defense, notes) : 0) +
    (flag(s, 'mentor') && !pass ? 0.055 : 0) +
    (flag(s, 'benchBoss') && (pass || trick) ? 0.17 : 0) +
    (flag(s, 'noBounce') && !long ? 0.08 : 0) +
    (s.contract === 'bench' || s.team === '北境王冠'
      ? 0.04
      : s.contract === 'starter' || s.team === '临湾海盐'
        ? -0.035
        : 0) -
    0.025 * year(s) -
    (final ? (s.plot ? 0.18 + 0.04 * Math.min(3, s.titles) : 0.1) : 0)
  const activeSkill = pass
    ? has(6)
      ? 6
      : -1
    : long
      ? has(9)
        ? 9
        : has(5)
          ? 5
          : -1
      : has(8)
        ? 8
        : has(1)
          ? 1
          : has(0)
            ? 0
            : -1
  if (activeSkill >= 0) notes.push(talents[activeSkill][0] + '生效')
  if (final) notes.push('决赛防守升级')
  if (final && s.plot && s.titles) notes.push('冠军被重点研究 · 防守再升级')
  const odds = Math.min(final && s.plot ? 0.85 : 0.95, Math.max(0.07, chance + adjustment))
  let hit = flip(s, 90) < odds
  if (((action === 'power' && s.tour?.rewind) || action === 'rescue') && !hit) {
    hit = flip(s, 1698) < Math.min(0.95, odds + 0.15)
    notes.push(
      hit
        ? action === 'rescue'
          ? '失手回收 · 补投命中'
          : '借来的一秒 · 补投命中'
        : '补投也被封住',
    )
  }
  const a = score + (hit ? points : 0),
    b = score + down
  const overtime = a === b
  const bench = overtime && flag(s, 'bench')
  if (bench) notes.push('替补席清洁队 · 加时接力')
  const won =
    a > b ||
    (overtime &&
      flip(s, 91) < 0.48 + (bench ? 0.09 : 0) + (s.v.health - 50) * 0.003 + s.v.teamplay * 0.01)
  const title = won && final
  if (won) {
    s.wins++
    s.seasonWins++
  }
  if (s.story && teammate === '大橘' && pass && hit && won) add(s.flags, 'catWin')
  if (title) {
    s.titles++
    notes.push('捧起冠军奖杯')
  }
  if (big) {
    s.seasonWins = 0
    s.focus += 2
    if (flag(s, 'owner')) notes.push('球馆分红 +10 万')
  }
  const scoreline: [number, number] = [
    a + (overtime && won ? 2 : 0),
    b + (overtime && !won ? 2 : 0),
  ]
  const event =
    (pressure && pass
      ? '包夹漏人，'
      : pressure && !trick
        ? '两人封堵，'
        : defense === '收缩禁区' && long
          ? '防线收缩，'
          : defense === '扑防外线' && !long
            ? '扑防留下空当，'
            : '') +
    (pass
      ? teammate + (open ? '空位接球' : '被紧逼接球')
      : long
        ? '你在远弧出手'
        : trick
          ? '你拉开空间攻筐'
          : flag(s, 'noBounce')
            ? '你完成空接'
            : has(1)
              ? '你起跳扣篮'
              : '你迎着防守上篮') +
    (hit ? '命中！' : '偏出。') +
    (overtime ? '打进加时，' : '') +
    (won ? '赢下比赛' : '遗憾落败') +
    ' ' +
    scoreline.join('比') +
    '。' +
    (big ? '赛季结束，休整恢复。' : '')
  return {
    finish: {
      play: style,
      ...(nbaLife(s) ? { matchup: { team: s.team, opponent: opponent(s, final), final } } : {}),
      ...(meeting
        ? {
            meeting: {
              team: meeting.team,
              name: meeting.name,
              ally: meeting.ally,
              style: meeting.style,
            },
          }
        : {}),
      hit,
      score: scoreline,
      overtime,
      champion: title,
      ...(pass ? { target: teammate } : {}),
    },
    choice: [
      '',
      {
        health: (big ? 17 : 0) - (s.era === 1 && !long ? 10 : 5),
        fame: (title ? 8 : won ? 3 : -1) + (won && flag(s, 'column') ? 2 : 0),
        cash: (title ? 9 : won ? 3 : 1) + (big && flag(s, 'owner') ? 10 : 0),
        mind: won ? 4 : -5,
        role: won ? 4 : -4,
        teamplay: pass ? 1 : 0,
        coach: won ? 4 : -1,
      },
      event,
    ],
  }
}

export function step(old: Life, act: Action): Life {
  const error = blocked(old, act)
  if (error) throw Error(error)
  const s: Life = {
    ...old,
    ...(old.arc ? { arc: structuredClone(old.arc) } : {}),
    ...(old.tour
      ? {
          tour: {
            ...old.tour,
            season: { ...old.tour.season },
            history: [...old.tour.history],
            trust: { ...old.tour.trust },
          },
        }
      : {}),
    ...(old.plot
      ? {
          plot: {
            ...old.plot,
            active: [...old.plot.active],
            links: { ...old.plot.links },
            edges: [...old.plot.edges],
            future: [...old.plot.future],
          },
        }
      : {}),
    ...(old.story ? { story: { ...old.story, pending: [...old.story.pending] } } : {}),
    v: { ...old.v },
    flags: [...old.flags],
    skills: [...old.skills],
    seen: [...old.seen],
    memory: { ...old.memory },
    moves: [...old.moves, act],
    achievements: [...old.achievements],
    log: [...old.log],
  }
  const notes: string[] = []
  if (s.arc?.post) return secondStep(s, act)
  if (act === 'draw') {
    const pool = [0, 1, 2, 3, 4, 5, 6, 7].filter((n) => !s.skills.includes(n))
    s.tickets--
    if (s.plot && s.skills.filter((i) => i < 8).length >= 5) pool.length = 0
    if (pool.length) learn(s, pick(pool, flip(s, 61 + s.skills.length)), notes)
    else {
      s.focus += 2
      notes.push(s.plot ? '五个抽取栏已满，转化为 2 命运点' : '基础技能集齐，转化为 2 命运点')
    }
    const reply = s.story
      ? reaction(old, s, act, pool.length ? talents[s.skills[old.skills.length]][0] : undefined)
      : undefined
    s.log.push({
      ...(reply ? { reaction: reply } : {}),
      turn: s.turn,
      ...(s.arc ? { chapter: s.seen.length + 1 } : {}),
      title: '技能抽取',
      choice: '技能券 −1',
      result: notes.join(' · '),
      changes: [],
    })
    return s
  }
  const { choice, style, cost } = choices(s, act)!
  const id = s.card.id
  const game = style ? play(s, act, style, notes) : undefined
  const [, effect, result] = game?.choice ?? choice
  if (act === 'hangup' && s.turn % 12 === 0 && s.tour) {
    // The final belonged to the previous year. A retirement between seasons
    // must not create a phantom season or change that game's turn index.
    s.tour.end = '总决赛后主动挂靴'
    s.tour.season = s.tour.history.at(-1)!
    if (s.arc) {
      s.arc.slots.push(s.turn)
      s.seen.push(id)
    }
    s.log.push({
      ...(s.arc ? { chapter: s.seen.length } : {}),
      turn: s.turn - 1,
      title: s.card.title,
      choice: choice[0],
      result,
      changes: [],
    })
    s.story!.pending = []
    s.story!.suspended = undefined
    s.plot!.active = []
    if (s.plot!.prospect === 'pending') s.plot!.prospect = undefined
    retire(s, finish7(s))
    return s
  }
  if (cost) {
    s.focus -= cost
    notes.push('命运点 −' + cost)
  }
  if (s.plot && act !== 'hangup') change(s, act, notes)
  const path = act === 'left' || act === 'right'
  if (
    s.plot &&
    (id === 'endrace' || id === 'endref') &&
    s.skills.includes(0) &&
    s.skills.includes(2) &&
    !s.skills.includes(8)
  )
    learn(s, 8, notes)
  if (id === 'start' && act === 'right') add(s.flags, 'ticket')
  if ((id === 'ticket' && act === 'left') || (act === 'audition' && s.v.mascot >= 30))
    add(s.flags, 'trial')
  if (id === 'contract' && (act === 'left' || act === 'special')) {
    add(s.flags, 'duo')
    add(s.achievements, '一人一猫，双核驱动')
  }
  if (id === 'dance' && act === 'left') {
    add(s.flags, 'dancer')
    learn(s, 2, notes)
  }
  if (id === 'rivalry' && act === 'left') {
    add(s.flags, 'friends')
    add(s.achievements, '和宿敌成为朋友')
  }
  if (id === 'revolt' && path) {
    if (act === 'left') add(s.flags, 'quit')
    else s.tickets += 2
  }
  if (id === 'phone' && path) {
    if (nbaLife(s)) {
      s.team = offers(s)[act === 'left' ? 0 : 1]
      s.contract = act === 'left' ? 'bench' : 'starter'
    } else s.team = act === 'left' ? '北境王冠' : '临湾海盐'
  }
  if (id === 'deadline' && act === 'left') add(s.flags, 'defied')
  if (id === 'deadline' && act === 'right') add(s.flags, 'benchBoss')
  if (id === 'coachChange' && path) add(s.flags, act === 'left' ? 'motion' : 'mentor')
  if (id === 'glitch' && path) {
    if (act === 'right') add(s.flags, 'noBounce')
    add(s.flags, 'history')
    add(s.achievements, '篮球革命者')
  }
  if (act === 'tactic' && !style && s.v.coach >= 45) add(s.flags, 'space')
  if (act === 'buy' && s.v.cash >= 50 && s.v.agent >= 40) add(s.flags, 'owner')
  if (act === 'retire') add(s.flags, 'retire')
  for (const key of Object.keys(effect) as (keyof Values)[]) {
    let diff = effect[key]!
    if (key === 'skill' && s.v.skill >= 80 && diff > 0)
      diff = Math.floor(diff / 2) + Number(diff % 2 === 1 && flip(s, 191) < 0.3)
    if (key === 'role' && s.v.role >= 70 && diff > 0) diff = Math.ceil(diff * 0.5)
    s.v[key] = clamp(
      s.v[key] +
        (key === 'health' && diff < 0 && s.skills.includes(3) ? Math.ceil(diff * 0.5) : diff),
    )
    if (people.includes(key as NPC) && diff !== 0)
      s.memory[key as NPC] = '第 ' + (s.seen.length + 1) + ' 幕 · ' + choice[0] + '。' + result
  }
  const v = s.v
  if (s.tour) {
    if (game) closeGame(s, game.finish, notes)
    if (id === 'rehab7') {
      s.tour.rehab = false
      const wins = Array.from({ length: 10 }, (_, i) =>
        Number(dice(s.start.seed, s.turn, 1900 + i) < 0.48 + ((home(s)?.strength ?? 3) - 3) * 0.07),
      ).reduce<number>((a, b) => a + b, 0)
      s.tour.season =
        wins >= 4
          ? { wins, phase: '门票战' }
          : { wins, phase: '休赛期', exit: '康复中 · 无缘季后赛' }
      s.tour.season.team = s.team
      if (act === 'left') s.tour.call = 'dish'
      notes.push(summary(s))
    }
    if (act === 'hangup') s.tour.end = '主动挂靴'
    else if (act !== 'favor') summerMove(s, act, notes)
  }
  if (id === 'phone' && path) v.role = act === 'left' ? 23 : 66
  if (id === 'game' && s.turn % 12 === 11) {
    notes.push('休赛期 · 命运点 +2')
    if (s.start.story === 3 && s.titles > old.titles) {
      notes.push('夺冠巡游 · 保留声望、心态与轮换地位')
    } else {
      v.fame = Math.max(0, v.fame - 5)
      v.mind = Math.round(55 + (v.mind - 55) * 0.7)
      v.role = Math.round(v.role * 0.9)
      if (s.start.story === 3) notes.push('休赛期 · 热度回落，心态向 55 恢复，轮换重新竞争')
    }
  }
  if (!flag(s, 'quit')) {
    const metric = (x: Life) =>
      [x.v.training + x.v.teamplay, x.v.party + x.v.rebellion, x.v.study + x.wins][s.system]
    s.progress += metric(s) - metric(old) + Number((s.turn + 1) % 6 === 0)
    while (s.progress >= goal(s)) {
      s.progress -= goal(s)
      s.level++
      s.tickets++
      s.focus++
      notes.push('任务达成 · 技能券 +1，命运点 +1')
    }
  }
  if (flag(s, 'defied')) add(s.achievements, '撕掉命运的票根')
  if (s.skills.includes(8)) add(s.achievements, '节奏欺诈师')
  if (v.party >= 5) add(s.achievements, '夜色中的常客')
  if (s.titles > old.titles) add(s.achievements, flag(s, 'quit') ? '不靠系统也夺冠' : '第一枚戒指')
  if (flag(s, 'owner')) add(s.achievements, '给自己发工资')
  if (v.role >= 78 && old.v.role < 78) notes.push('升为球队核心')
  if (s.plot && game?.finish.champion && game.finish.matchup)
    s.plot.future.push(
      '第 ' + (year(s) + 1) + ' 季 · ' + s.team + '击败' + game.finish.matchup.opponent + '夺冠',
    )
  if (s.story && act !== 'hangup')
    direct(
      old,
      s,
      s.arc && game
        ? style === 'dish'
          ? 'special'
          : style === 'drive'
            ? 'left'
            : act
        : act === 'signature' && style === 'dish'
          ? 'special'
          : act,
      notes,
    )
  if (s.start.story === 3) {
    branch(s, old, act, notes)
    if (id === 'game' && s.turn % 12 !== 11 && s.v.health < old.v.health)
      notes.push('关键球消耗体力')
    if (id === 'game' && old.wins === s.wins) notes.push('失利影响信心和教练评价')
  }
  if (s.tour) {
    resolve7(s, old, act, game?.finish, notes)
    if (s.arc) {
      arcStep(s, old, act, game?.finish, notes)
      mentorStep(s, old, act, game?.finish, notes)
      s.arc.quiet = major(old) ? 0 : s.arc.quiet + 1
    }
    if (s.turn % 12 === 11) seasonBreak(s, notes)
  }
  for (const key of Object.keys(labels) as (keyof typeof labels)[]) {
    const delta = v[key] - old.v[key]
    const label = key === 'coach' ? personLabel(s, key) : labels[key]
    if (delta) notes.push(label + (delta > 0 ? ' +' : ' ') + delta)
  }
  for (const award of s.achievements)
    if (!old.achievements.includes(award)) notes.unshift('成就 · ' + award)
  const reply =
    s.tour && (personal(old) || newScene(old) || game || act === 'hangup')
      ? game && home(old)
        ? lockerReply(old, game.finish)
        : undefined
      : id === 'nbaStar'
        ? undefined
        : s.story
          ? forkCard(s)
            ? voices3(s, act)
            : reaction(old, s, act === 'signature' && style === 'dish' ? 'special' : act)
          : undefined
  s.log.push({
    ...(s.arc ? { chapter: s.seen.length + 1 } : {}),
    ...(game ? { finish: game.finish } : {}),
    ...(reply ? { reaction: reply } : {}),
    turn: s.turn,
    title: s.card.title,
    choice: choice[0],
    result: game?.finish.meeting && !s.tour ? result + followup(game.finish) : result,
    changes: notes,
  })
  s.turn++
  s.seen.push(id)
  if (s.tour) {
    if (s.tour.end) {
      retire(s, finish7(s))
      if (s.plot!.active.length || s.story!.pending.length)
        s.log.at(-1)!.changes.push('生涯结束，未履行的约定随合同终止')
      s.plot!.active = []
      s.story!.pending = []
      s.story!.suspended = undefined
      if (s.plot!.prospect === 'pending') s.plot!.prospect = undefined
    } else if (s.arc) advance8(s)
    else s.card = deal(s)
  } else if (s.turn === length) {
    s.ending = routeEnding(s) || epilogue(s)
  } else s.card = deal(s)
  return s
}

// Only compress unplayed routine days. Never resolve a choice on behalf of the player.
function advance8(s: Life) {
  const x = s.arc!
  for (;;) {
    s.card = deal(s)
    if (major(s) || s.turn % 12 === 11 || s.story?.suspended) return
    const rate = s.tour!.season.exit ? 0.88 : year(s) >= 3 ? 0.76 : year(s) === 0 ? 0.23 : 0.52
    if (flip(s, 2789) >= rate) return
    x.quiet++
    s.turn++
  }
}

function epilogue(s: Life) {
  const specialEnding = s.start.story === 3 ? careerEnd(s) : ''
  if (specialEnding) return specialEnding
  const { v, titles } = s
  if (s.story && s.achievements.includes('消失的四十七场') && s.titles)
    return '记得四十八种结局的人'
  if (s.plot && flag(s, 'second')) return '多活了一秒的人'
  if (s.plot && flag(s, 'scout') && s.v.study >= 4) return '比选秀早一步的球探'
  if (s.plot && s.achievements.includes('错鞋炼金术') && titles) return '穿错鞋的冠军'
  if (flag(s, 'benchBoss')) return '穿球衣的主教练'
  if (flag(s, 'owner')) return '把主场买下来的人'
  if (flag(s, 'duo')) return titles ? '人猫双核传奇' : '最受欢迎的落选搭档'
  if (s.story && s.achievements.includes('主教练的老师') && flag(s, 'lecture') && v.coach >= 60)
    return '给教练上课的人'
  if (flag(s, 'quit') && titles) return '靠自己夺冠的人'
  if (flag(s, 'friends') && v.rival >= 75) return '宿敌合伙人'
  if (v.party >= 5 && v.fame >= 50) return '舞池里的全明星'
  if (titles >= 3) return '王朝的缔造者'
  if (v.study >= 8 && v.coach >= 60) return '教练席的新面孔'
  if (titles && v.role < 40) return '板凳席上的冠军'
  if (titles) return '冠军拼图'
  return v.fame >= 75 ? '跨界巨星' : '街灯下的无冕之王'
}

export function autoChoice(s: Life, usePowers = true): Action {
  const v = s.v
  const score = (e: Effect) =>
    (e.health ?? 0) * (v.health < 38 ? 4 : 0.15) +
    (e.skill ?? 0) * (v.skill >= 80 ? 1 : 3) +
    (e.role ?? 0) * (v.role < 50 ? 1 : 0.3) +
    (e.cash ?? 0) * (v.cash < 10 ? 2 : 0.25) +
    (e.mind ?? 0) * 0.4 +
    (s.system === 1
      ? ((e.party ?? 0) + (e.rebellion ?? 0)) * 4
      : s.system === 2
        ? (e.study ?? 0) * 4
        : (e.training ?? 0) * 3) +
    counters.reduce((n, key) => n + (e[key] ?? 0) * (1 + v[key] * 0.5), 0)
  if (s.card.id === 'game') {
    const g = gameContext(s)
    if (usePowers && s.tour) {
      if (s.arc) {
        if (!blocked(s, 'relay') && g.defense === '包夹持球人') return 'relay'
        if (s.arc.contract === 'feed') return !blocked(s, 'decoy') ? 'decoy' : 'special'
        if (!blocked(s, 'mentor')) return 'mentor'
        if (g.down <= 2 && !blocked(s, 'dash')) return 'dash'
        if (!blocked(s, 'rescue')) return 'rescue'
        if (g.open && !blocked(s, 'decoy')) return 'decoy'
      }
      if (g.open && power(s, 'tandem')) return 'tandem'
      if (g.down >= 2 && power(s, 'power')) return 'power'
      if (power(s, 'copy') && (g.open || s.tour.bonus === 'long')) return 'copy'
    }
    if (debt(s)) return 'right'
    return g.open && g.down > 1
      ? 'special'
      : g.down > 2 || g.defense === '收缩禁区'
        ? 'right'
        : 'left'
  }
  if (s.arc && !blocked(s, 'favor')) return 'favor'
  return (
    (['left', 'right'] as const)
      .filter((a) => !blocked(s, a))
      .sort((a, b) => score(s.card[b][1]) - score(s.card[a][1]))[0] ?? 'rest'
  )
}
export function familiar(s: Life) {
  return (
    !!s.start.previous?.includes(s.card.id) &&
    !s.ending &&
    !major(s) &&
    cards.some((c) => c.id === s.card.id)
  )
}
export function major(s: Life) {
  return (
    newScene(s) ||
    !!personal(s) ||
    !!s.card.pitch ||
    !!s.card.settle ||
    forkCard(s) ||
    (!!s.story && (scripted(s.card.id) || s.card.id === 'start')) ||
    s.card.id === 'game' ||
    s.card.id === 'nbaStar' ||
    s.card.id === 'deadline' ||
    secret.some((c) => c.id === s.card.id)
  )
}
