import type { Action, Finish, Life } from './engine.ts'
import type { Card, Choice } from './cards.ts'
import { roll } from './draw.ts'
import { firstUnit, home, seasonNo } from './tour.ts'
import { debt } from './forks.ts'
import { emptyMentor, type MentorState } from './mentors8.ts'
import type { SecondAct } from './second8.ts'

export type Arc = {
  mentor: MentorState
  slots: number[]
  quiet: number
  last: number
  misses: number
  losses: number
  rests: number
  shares: number
  salary: number
  sponsor: number
  post?: SecondAct
  acquisition?: string
  discarded?: string
  oldClub?: string
  revenge?: string
  grudge?: string
  loan?: string
  remembered?: string
  seasonDrill?: number
  sprint?: number
  mascot?: 'race' | 'feed'
  contract?: 'race' | 'feed'
  partner?: boolean
  coupon?: 'bet' | 'insured'
  settle?: 'won' | 'lost'
  shadow?: number
  pioneer?: boolean
  radar?: boolean
}
export const freshArc = (): Arc => ({
  mentor: emptyMentor(),
  slots: [],
  quiet: 0,
  last: -5,
  misses: 0,
  losses: 0,
  rests: 0,
  shares: 0,
  salary: 0,
  sponsor: 0,
})
export const newScene = (s: Life) =>
  !!s.arc && (s.card.id.startsWith('mentor') || s.card.id.endsWith('8'))
export const arcPrize = (s: Life) => {
  const a = s.arc
  if (!a) return []
  const list = []
  if (a.post) return a.shares ? ['器材股权 ×' + a.shares] : []
  if (a.sprint) list.push('百米起跑 ×' + a.sprint)
  if (a.shadow) list.push('失手回收 ×' + a.shadow)
  if ((a.partner || a.pioneer) && a.sprint) list.push('融合 · 百米接力')
  if (a.partner) list.push('大橘 · 第六人传球')
  if (a.pioneer) list.push('无三分线 · 反向空间')
  if (a.radar) list.push('静止侦察 · 休整换复刻')
  if (a.shares) list.push('器材股权 ×' + a.shares)
  if (a.contract) list.push('错投任务 · ' + (a.contract === 'feed' ? '分球得分' : '亲自得分'))
  if (a.coupon) list.push('未来合约 · ' + (a.coupon === 'bet' ? '押下场胜利' : '失利保险'))
  if (a.loan) list.push(a.loan + ' · 留队人情')
  if (a.grudge) list.push('下次揭幕战 · ' + a.grudge)
  return list
}
const mark = (s: Life, title: string) => {
  if (!s.achievements.includes(title)) s.achievements.push(title)
}
export function twist(s: Life): Card | undefined {
  const a = s.arc!,
    t = s.tour!,
    r = (salt: number) => roll(s.start.seed, s.turn, 2400 + salt)
  const fresh = (id: string) => !s.seen.includes(id)
  // A world's affinities are rolled once. Daily retries cannot turn rare lines into certainties.
  const affinity = (salt: number) => roll(s.start.seed, 0, 2900 + salt)
  const quiet = a.quiet,
    active = !s.flags.includes('quit')
  const beforeEnd = seasonNo(s) < 7 || !t.season.exit
  if (a.settle)
    return {
      id: 'receipt8',
      face: 'system',
      title: '未来寄回了比赛用球',
      text:
        (a.settle === 'won'
          ? '上一战你赢了，十年后的你却输了。'
          : '你输了。十年后的你把那次失手剪成了教材。') +
        '球里只剩两件东西，一帧慢动作和一份器材公司的原始股。只能拿一样。',
      left: ['留慢动作', {}, '下一场起可以回收一次失手，改为补投。'],
      right: ['留原始股', {}, '你成了器材公司股东。攒满两份股权可在退役后联合收购球队。'],
    }
  if (a.grudge && s.turn % 12 < 3 && fresh('reunion8') && !t.rehab)
    return {
      id: 'reunion8',
      face: 'rival',
      title: '访客更衣室 · 你还认得路',
      text:
        a.grudge + '把你旧柜子上的名字揭掉了。装备师还留着那条贴纸。揭幕战，想让谁来投最后一球？',
      left: ['我亲自来', {}, '你把贴纸缠上手腕。对老东家亲自得分并赢球，就能把失手回收术带走。'],
      right: ['让新搭档投', {}, '你把贴纸贴在战术板上。如果分球取胜，队友会记住是谁给了他这一投。'],
    }
  if (
    a.remembered &&
    (affinity(4) < 0.38 || s.v.role < 20) &&
    !a.loan &&
    fresh('favor8') &&
    (s.v.role < 28 || s.v.health < 26 || a.losses >= 2) &&
    seasonNo(s) >= 2
  )
    return {
      id: 'favor8',
      face: 'agent',
      title: '一张十天合同，背面有你的笔迹',
      text:
        a.remembered +
        '还留着你们当年合练的那页战术。现在换他替你争取一次试训。要把这份人情留到被裁时，还是送给下一位落选秀？',
      left: ['保留试训名额', {}, '下次面临裁员或续约，可用人情换留队机会，伤病仍需康复。'],
      right: [
        '把机会传下去',
        { agent: 9 },
        '球员工会替你留了名片。退役后有机会接管一批落选新人的合同。',
      ],
    }
  if (t.deal === 'factory' && a.shares === 1 && fresh('shares8') && a.sponsor >= 18)
    return {
      id: 'shares8',
      face: 'agent',
      title: '工厂准备把篮圈挂上交易所',
      text:
        '场外已结算 ' +
        a.sponsor +
        ' 万，球员固定薪水累计 ' +
        a.salary +
        ' 万。锅厂想用第二份股权结清以后的分红。你翻到最后一页，发现收购意向书上印着' +
        (a.discarded ?? a.oldClub ?? s.team) +
        '。',
      left: ['分红换股份', {}, '从今天起不再收九万分红。退役后可带财团去敲球队的门。'],
      right: ['拿现金流', { cash: 10 }, '你继续收分红，另一份股份被打包卖掉。'],
    }
  if (a.mascot && fresh('maskResult8'))
    return {
      id: 'maskResult8',
      face: 'mascot',
      title: '更衣室的头套自己签了到',
      text:
        (a.mascot === 'feed' ? '大橘把你传球的路线缝进头套。' : '大橘把起跑器装在替补席下。') +
        '系统发来更正函：绑定对象填反了。要把奖励还给它，还是把两份天赋缝在一起？',
      left: ['让它当助教', {}, '从今往后，大橘会在场边替你打暗号。解锁绕过包夹的第六人传球。'],
      right: [
        '缝进球鞋',
        {},
        '大橘拆掉拉链。你获得三次百米起跑，落后时可以抢在防守落位前完成冲筐。',
      ],
    }
  if (
    !beforeEnd ||
    (s.flags.includes('leave') && !s.flags.includes('back')) ||
    s.turn - a.last < 2 ||
    s.story?.suspended
  )
    return
  if (fresh('portal8') && s.turn > 6 && r(1) < 0.0014)
    return {
      id: 'portal8',
      face: 'system',
      title: '传奇 · 你在博物馆偷到了自己的膝盖',
      text: '展签写着「原装，仅使用过一次」。玻璃另一边的老年人正在替你热身。他说装回去就能再跑，可这会让一场未来的失手凭空消失。',
      left: ['把膝盖装回去', { health: 38 }, '体检表重新长出半页。你获得四次百米起跑。'],
      right: ['把失手打包', {}, '你带走两次失手回收机会。补投只结算一球，已经输掉的比赛不会重赛。'],
    }
  const pressure = Math.min(0.7, 0.12 + 0.17 * quiet + (t.season.exit ? 0.07 : 0))
  if (r(2) > pressure) return
  const options: Card[] = []
  if (
    active &&
    s.turn > 4 &&
    (affinity(1) < 0.115 || s.v.mascot >= 55) &&
    fresh('mask8') &&
    !s.flags.includes('duo') &&
    (s.system === 1 || s.v.mascot >= 26 || s.v.rebellion >= 2)
  )
    options.push({
      id: 'mask8',
      face: 'mascot',
      title: '系统绑定成功。宿主重达八公斤',
      text: '领奖台上只有一只猫头套。大橘把新发的任务券叼走，替你报了男子百米。它在背面写下任务：下一次领奖前必须由宿主完成一次得分。',
      left: ['我替它跑', {}, '下一战起，亲自命中一次。训练场给你一次百米起跑。'],
      right: ['教它认助攻', {}, '分球得分也算交差。任务没完成前，系统会替你留着这张券。'],
    })
  if ((affinity(2) < 0.33 || s.v.mind < 25) && a.losses >= 1 && fresh('rewind8') && active)
    options.push({
      id: 'rewind8',
      face: 'system',
      title: '十年后的你打来一通反向电话',
      text: '听筒里是上次输球的终场哨。未来的你想和现在的你交换下一场的结局。已经发生的那场不会重打。你要押下一胜，还是给下一次输球买保险？',
      left: ['押我会赢', { mind: 3 }, '下场若赢就能打开未来的包裹，输了就扣一点命运。'],
      right: ['输球险', { role: -2 }, '你交出了部分轮换。下场若输，未来的自己会寄来补偿。'],
    })
  if (
    s.era === 0 &&
    (affinity(3) < 0.58 || s.v.study >= 5) &&
    fresh('spacing8') &&
    (s.v.study || s.system === 2 || s.v.teamplay >= 2)
  )
    options.push({
      id: 'spacing8',
      face: 'coach',
      title: '你用粉笔提前画了三分线',
      text:
        '裁判擦掉了线。' +
        home(s)!.coach +
        '却发现防守人还在跟着你往外走。没有三分的年代，能不能用一条不存在的线给内线做掩护？',
      left: ['让中锋反切', {}, '虚线不会多算一分。以后可以用假远投给篮下队友传球，专破收缩。'],
      right: ['开班卖粉笔', { cash: 7 }, '器材厂要了粉笔的配方，给你留了一份股权。'],
    })
  if (
    (affinity(5) < 0.32 || s.v.party >= 4) &&
    (s.v.party >= 2 || s.v.training >= 3 || s.skills.includes(0)) &&
    active &&
    fresh('sprint8')
  )
    options.push({
      id: 'sprint8',
      face: 'street',
      title: '系统把球馆地址填到了田径场',
      text: '技能包里是百米起跑器。发令员问你跑第几道，你指了指篮下。跑完这一枪，裁判说以后必须把鞋底的火星扫干净。',
      left: ['练第一步', { health: -3 }, '获得两次百米起跑。突破成功时，对手来不及包夹。'],
      right: ['让队友接棒', { teamplay: 2 }, '运动会的接力棒变成传球暗号，解锁一次强化分球。'],
    })
  if (a.rests >= 2 && fresh('still8'))
    options.push({
      id: 'still8',
      face: 'night',
      title: '你连续躺平，系统判你为固定机位',
      text: '你的枕头收到了球探证。原来躺着看完整场，正好能看清每一次弱侧偷跑。',
      left: ['领取球探证', {}, '以后每次主动休整，还可以复刻一次分球。'],
      right: ['卖机位', { cash: 16 }, '录像师预付了钱。你把那段画面剪成一次失手回收。'],
    })
  if (options.length) return options[Math.floor(r(3) * options.length)]
}

export function arcAction(s: Life, a: Action) {
  const x = s.arc
  if (!x || x.post) return
  const option = (text: string, style: 'drive' | 'long' | 'dish') => ({
    choice: [text, {}, ''] as Choice,
    style,
  })
  if (s.card.id === 'game') {
    if (a === 'relay' && x.sprint && (x.partner || x.pioneer) && !debt(s))
      return option('融合 · 起跑后回头传', 'dish')
    if (a === 'dash' && x.sprint && !debt(s)) return option('百米起跑 · 2 分', 'drive')
    if (a === 'rescue' && x.shadow) return option('失手回收 · 远投补一次', 'long')
    if (a === 'decoy' && (x.partner || x.pioneer))
      return option(x.partner ? '第六人暗号 · 分球' : '虚线反切 · 分球', 'dish')
  }
  if (a === 'favor' && ['waive7', 'choice7'].includes(s.card.id) && x.loan)
    return {
      choice: [
        '兑现人情 · 留队',
        { role: 23, health: 14 },
        x.loan + '兑现了承诺。你得到一个替补名额。',
      ] as Choice,
    }
}
export function arcBonus(s: Life, a: Action, defense: string, notes: string[]) {
  if (!s.arc) return 0
  if (a === 'relay') {
    notes.push('百米接力 · 冲筐吸走两人，暗号传向弱侧')
    return 0.45
  }
  if (a === 'dash') {
    notes.push('田径起跑 · 抢在协防前')
    return 0.26 + (defense === '包夹持球人' ? 0.19 : 0)
  }
  if (a === 'decoy') {
    const works =
      (s.arc.partner && defense === '包夹持球人') || (s.arc.pioneer && defense === '收缩禁区')
    notes.push(works ? '识破协防 · 接球点已清空' : '暗号送达')
    return works ? 0.38 : 0.11
  }
  return 0
}
export function arcStep(s: Life, old: Life, a: Action, f: Finish | undefined, notes: string[]) {
  const x = s.arc!,
    t = s.tour!,
    id = old.card.id,
    left = a === 'left'
  x.slots.push(s.turn)
  const day = s.turn % 12
  if (newScene(old)) x.last = s.turn
  if (a === 'rest') {
    x.rests++
    if (x.radar) {
      t.bonus = 'dish'
      notes.push('固定机位 · 复刻分球')
    }
  }
  if (
    ['unit7', 'captain7'].includes(id) ||
    (id.startsWith('mentor') && !id.startsWith('mentorReturn'))
  )
    x.seasonDrill = seasonNo(s)
  if (!x.remembered && ((id === 'unit7' && left) || (id === 'captain7' && !left)))
    x.remembered = firstUnit(old)
  if (id === 'favor8') {
    if (left) x.loan = x.remembered
    else mark(s, '新人代理资格')
  }
  if (a === 'favor') {
    x.loan = undefined
    t.encore = true
    if (old.v.health < 25) t.rehab = true
    notes.push('旧人情已兑现 · 留队')
  }
  if (id === 'reunion8') s.flags.push(left ? 'revengeLead' : 'revengePass')
  if (id === 'mask8') {
    x.contract = left ? 'race' : 'feed'
    if (left) x.sprint = (x.sprint ?? 0) + 1
    else t.bonus = 'dish'
  }
  if (id === 'maskResult8') {
    x.mascot = undefined
    if (left) x.partner = true
    else x.sprint = (x.sprint ?? 0) + 3
    s.tickets++
    mark(s, '和头套共用一个系统')
  }
  if (id === 'rewind8') x.coupon = left ? 'bet' : 'insured'
  if (id === 'receipt8') {
    x.settle = undefined
    if (left) x.shadow = (x.shadow ?? 0) + 1
    else x.shares++
  }
  if (id === 'still8') {
    if (left) x.radar = true
    else x.shadow = (x.shadow ?? 0) + 1
    mark(s, '枕头球探')
  }
  if (id === 'portal8') {
    if (left) x.sprint = (x.sprint ?? 0) + 4
    else x.shadow = (x.shadow ?? 0) + 2
    mark(s, '有人替我老去')
  }
  if (id === 'spacing8') {
    if (left) x.pioneer = true
    else x.shares++
  }
  if (id === 'sprint8') {
    if (left) x.sprint = (x.sprint ?? 0) + 2
    else t.bonus = 'dish'
  }
  if (id === 'shares8' && left) {
    x.shares++
    x.acquisition = x.discarded ?? x.oldClub ?? s.team
    t.deal = 'closed'
    mark(s, '从打铁到董事席')
  }
  if (t.deal === 'factory' && old.tour!.deal !== 'factory') {
    x.shares++
    notes.push('器材公司 · 股权 +1')
  }
  if (t.pay > old.tour!.pay) x.sponsor += t.pay - old.tour!.pay
  if (f) {
    const won = f.score[0] > f.score[1]
    if (a === 'dash' || a === 'relay') x.sprint = (x.sprint ?? 1) - 1
    if (a === 'relay' && f.hit) {
      mark(s, '田径场上的助攻王')
      t.bonus = 'dish'
      notes.push('接力成功 · 复刻分球')
    }
    if (a === 'rescue') {
      x.shadow = (x.shadow ?? 1) - 1
      t.stolen++
    }
    if (!f.hit && f.play !== 'dish') x.misses++
    if (!won) x.losses++
    if (x.contract && f.hit && (x.contract === 'feed') === (f.play === 'dish')) {
      x.mascot = x.contract
      x.contract = undefined
      notes.push('任务完成 · 猫头套发来申诉')
    }
    if (x.coupon) {
      if ((x.coupon === 'bet') === won) {
        x.settle = won ? 'won' : 'lost'
        notes.push('未来包裹已寄出')
      } else if (!won && s.focus) {
        s.focus--
        notes.push('未来赌约失败 · 命运点 −1')
      } else notes.push('未来合约到期，未兑现')
      x.coupon = undefined
    }
    if (f.matchup?.opponent === x.grudge && x.grudge) {
      const relay = f.play === 'dish'
      if (
        won &&
        f.hit &&
        ((relay && s.flags.includes('revengePass')) || (!relay && s.flags.includes('revengeLead')))
      ) {
        x.revenge = x.grudge
        if (relay) t.trust[firstUnit(old)] = Math.max(2, t.trust[firstUnit(old)] ?? 0)
        else x.shadow = (x.shadow ?? 0) + 1
        mark(s, '访客通道的回声')
        notes.push('击败旧主 · ' + (relay ? '解锁双人战术' : '获得失手回收'))
      } else notes.push('旧主重逢 · ' + (won ? '球队取胜，约定未达成' : '旧柜子留在了身后'))
      x.grudge = undefined
    }
    if (day === 3) x.grudge = undefined
  }
  if (day === 11) {
    x.salary += 4
    if (t.deal === 'factory') x.sponsor += 9
    if (x.sponsor > x.salary && x.sponsor >= 18) mark(s, '广告费比工资还高')
    s.v.cash = Math.min(100, s.v.cash + 4)
    notes.push('固定底薪 4 万 · 生涯累计 ' + x.salary + ' 万')
  }
  if (s.team !== old.team) {
    x.oldClub = old.team
    if (id === 'waive7') x.discarded = old.team
    if (
      s.era !== 3 &&
      !t.rehab &&
      !s.seen.includes('reunion8') &&
      (id === 'waive7' || old.v.role < 40 || roll(s.start.seed, s.turn, 2830) < 0.28)
    )
      x.grudge = old.team
  }
}
