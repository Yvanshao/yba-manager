import { route, routeCard, routePlan } from './routes.ts'
import { nbaLife } from './nba.ts'
import type { Life, Action } from './engine.ts'
import type { Card, Choice } from './cards.ts'

export const relics = { ticket: '退役门票', shoes: '宿敌签名鞋', ring: '冠军戒指' }
export type Relic = keyof typeof relics
const has = (s: Life, k: string) => s.flags.includes(k)
export function keepsakes(s: Life): Relic[] {
  const list: Relic[] = []
  if (!s.ending) return list
  if (has(s, 'ticket')) list.push('ticket')
  if (s.v.rival >= 40 || has(s, 'friends') || s.log.some((l) => l.choice === '找路野单挑'))
    list.push('shoes')
  if (s.titles) list.push('ring')
  return list
}
export const facts = [
  '1964 年，波士顿击败张伯伦领衔的旧金山勇士，拿到六连冠。',
  '1985–86 赛季，伯德所在的波士顿凯尔特人常规赛主场 40 胜 1 负。',
  '2015–16 赛季，库里投进 402 记常规赛三分，勇士拿下 73 胜。',
  '2048 年，踩在最外面那条线以外投进，得四分。',
]
const challenges = [
  '街区摆了张悬赏令，谁能在长人镇守的禁区拿两分，就能把球场改成自己的名字。你准备怎么打？',
  '街坊把主场唯一输球那天的录像借给你，磁带卡在最后一攻。你要给自己的球队补拍哪个结尾？',
  '全城的孩子都在练超远三分。只有社区队那位小中锋在拆篮筐。「反正没人进来。」你把他拉回场上。',
  '训练馆重力突然减半，投篮机把球卡进了灯架。你只有一次试验机会，修好后要把动作带进比赛。',
]
const vocations = ['篮球发明家', '更衣室领袖', '联盟异类']
const jobs = ['街口豆浆铺', '球鞋录像屋', '三分奶茶铺', '失重早餐车']
export function calling(s: Life) {
  const v = s.v
  const scores = [v.study, v.teamplay, v.rebellion + v.party]
  return scores.indexOf(Math.max(...scores))
}
export const profession = (s: Life) => vocations.findIndex((_, i) => has(s, 'path' + i))
export function identity(s: Life) {
  if (s.start.story !== 3) return ''
  if (has(s, 'leave') && !has(s, 'back')) return jobs[s.era] + ' · 暂别职业赛'
  const role = profession(s)
  return role < 0 ? '' : vocations[role]
}
const ids = [
  'recruit',
  'radioDay',
  'shadow',
  'frequency',
  'broadcast',
  'receiver',
  'deadAir',
  'lastCall',
  'mirrorStep',
  'reverse',
  'doublePay',
  'blackout',
  'shadowEnd',
  'chair',
  'stamp',
  'archive',
  'heir',
  'craft',
  'leave',
  'kiosk',
  'back',
  'graduates',
  'pact',
  'invoice',
  'returnLeg',
]
export const forkCard = (s: Life) => s.start.story === 3 && ids.includes(s.card.id)
export const debt = (s: Life) => s.start.story === 3 && has(s, 'soldDrive') && !has(s, 'redeem')
export function scene3(s: Life, roll: number): Card | undefined {
  const t = s.turn,
    done = (key: string) => s.seen.includes(key),
    shop = jobs[s.era],
    prof = profession(s)
  if (has(s, 'leave') && t === 29)
    return {
      id: 'chair',
      face: 'rival',
      title: '路野要借全店的椅子',
      text: '他说要练一套不会抱怨出场时间的阵容。五把椅子摆成联防，最后一把，他坚持留在你身边。',
      left: [
        '借他试一晚',
        { rival: 7, study: 1 },
        '凌晨你发现，每把椅子背后都写上了一名对手的号码。',
      ],
      right: [
        '把椅子改成投篮架',
        { skill: 2, training: 1 },
        '第一把折叠投篮架卖给了隔壁学校。路野只好把他的战术画到收据上。',
      ],
    }
  if (has(s, 'leave') && t === 30)
    return {
      id: 'stamp',
      face: 'street',
      title: '收银台上只有一张球票',
      text: '第一个客人没带钱，拿你的门票战球票来抵账。球票上你的名字已经被划掉。他问，少了你，还能赢吗？',
      left: [
        '教他看无球掩护',
        { teamplay: 1, mind: 6 },
        '你们摆开纸杯模拟跑位。他说要叫全班同学都来。',
      ],
      right: [
        '给他看职业绝招',
        { skill: 1, fame: 4 },
        '你把硬币投进三米外的存钱罐。门外的球员开始排队。',
      ],
    }
  if (t === 31 && has(s, 'leave'))
    return {
      id: 'kiosk',
      face: 'street',
      title: '今晚的球赛在店里',
      text:
        '门票战开打，你的座位空了。' +
        shop +
        '却排起长队。原来路野给每一张收据都印了你最怕的防守站位。排第一的是对手的首发。' +
        (has(s, 'lecture') ? '你认出了自己公开课的笔迹。' : '他想买整套破解图。'),
      left: [
        '关门带学徒',
        { cash: 0, study: 2, mind: 8 },
        '你把椅子摆成五个防守人，教孩子们跑出缺口。小学徒在黑板上画了第六把椅子。',
      ],
      right: [
        '卖他过期版本',
        { cash: 18, rival: -10, rebellion: 1 },
        '钱是收到了。可对方盯着图笑了。「原来你还没发现第六把椅子。」',
      ],
    }
  if (t === 32 && has(s, 'leave'))
    return {
      id: 'back',
      face: 'coach',
      title: '第六把椅子留给谁',
      text:
        (has(s, 'pupils')
          ? '小徒弟把椅子往场边一挪，空出一道传球线。'
          : '路野调转了那张旧图。你一直在防一把空椅子。') +
        '队里送来一张临时球员证。' +
        (s.tour
          ? '本季已经出局。下季揭幕战才能复出。'
          : s.seasonWins
            ? '你们还可以争冠。'
            : nbaLife(s)
              ? '下一场是赛季收官战。'
              : '下一场只能打保级战。') +
        '你要用什么身份回去？',
      left: [
        '穿回旧球衣',
        { role: 13, health: -6, skill: 2 },
        '你重回轮换。把第六把椅子当成防守人，今后突入禁区更稳。',
      ],
      right: [
        '带学徒一起归队',
        { teamplay: 2, coach: 12, role: 4 },
        '你以球员兼培训师回归。从店里学来的错位掩护，能帮队友接住关键分球。',
      ],
    }
  if (t % 4 === 3 || s.story?.suspended) return
  const side = routeCard(s)
  if (side) return side
  if (t === 4 && route(s.start) === 'ticket')
    return {
      id: 'archive',
      face: s.era === 3 ? 'system' : 'street',
      title: ['篮下悬赏', '丢失的一帧', '最后一个中锋', '天花板上的球'][s.era],
      text:
        nbaLife(s) && s.era === 1
          ? challenges[1].replace('主场', '绿军常规赛主场')
          : challenges[s.era],
      left: [
        '反着来，切篮下',
        { training: 1, health: -3 },
        '你把长人拉到外面，偷走他身后的空地。下场门票战左侧攻筐有优势。',
      ],
      right: [
        '赌一次远投',
        { study: 1, mind: 3 },
        '你在地板上留了脚印。下一场门票战，右侧后撤远投有优势。' +
          (s.era === 0 ? '记住，现在远投也只值两分。' : ''),
      ],
    }
  if (s.start.relic && t >= 12 && t <= 22 && !done('heir')) {
    const r = s.start.relic
    return {
      id: 'heir',
      face: r === 'ticket' ? 'mascot' : 'rival',
      title: '这东西我见过',
      text: {
        ticket:
          '旧票在检票机里卡了一下。售票员摘下帽子，露出两只橘耳朵。「上一次你进了场，我留在门外。这次能换我吗？」',
        shoes:
          '一家球馆的老板弯腰给你系鞋带。他也叫路野，和队里那个年轻人长得一模一样。「上辈子我在鞋底签过名。翻过来。」',
        ring: '珠宝店学徒拿着戒指不肯还。你认出了年轻的梁策。「这一枚，我在梦里举过。戒圈里面怎么是我的笔迹？」',
      }[r],
      left: [
        '把遗物交给他',
        { mind: 10, teamplay: 1 },
        '遗物消失，掌心多了一道旧战术的印记。下一次生死战或冠军战，可以请前世替你跑一次掩护。',
      ],
      right: [
        '留下当信物',
        { role: 4, study: 1 },
        '你决定自己写结尾。此后若有系统逼你交易，可以拿信物反悔。',
      ],
    }
  }
  if (
    (!s.start.edition || roll < 0.23) &&
    t >= 17 &&
    t <= 26 &&
    !done('craft') &&
    Math.max(s.v.study, s.v.teamplay, s.v.rebellion + s.v.party) >= 3
  ) {
    const role = calling(s)
    return {
      id: 'craft',
      face: ['coach', 'team', 'night'][role] as Card['face'],
      title: ['专利局退回了你的申请', '替补席匿名投票', '联盟点名禁止你'][role],
      text:
        [
          '你反复研究跑位，把战术画在透明鞋底上。专利局回信。「请先证明球鞋能阅读。」',
          '你一次次把球分出去。替补们把你的毛巾升到了球馆上空，要求最后一攻由你指挥。',
          '你长期违背安排，又把训练开到半夜。联盟发来禁止模仿通告，附图却把你的动作印反了。',
        ][role] +
        '要认领「' +
        vocations[role] +
        '」吗？',
      left: [
        '认领身份',
        { role: -5, fame: 7 },
        [
          '你把鞋底印成战术板。每季能花一点命运，使出一次错位远投。',
          '你接过那条毛巾。每季能花一点命运，叫一次弱侧接应。',
          '你照着错版练成镜像脚步。每季能花一点命运，偷一次反向切入。',
        ][role],
      ],
      right: [
        '保住上场时间',
        { role: 10, mind: 5 },
        '你把文件折成纸飞机。专心打球也有回报，球队把下场轮换还给了你。',
      ],
    }
  }
  if (
    (route(s.start) === 'ticket' || !s.start.previous?.includes('leave') || s.v.party >= 4) &&
    !s.tour?.season.exit &&
    t >= 28 &&
    t <= 30 &&
    !done('leave') &&
    !s.story?.pending.some((p) => p.id === 'lesson') &&
    (s.v.party >= 2 || s.v.agent >= 45 || has(s, 'owner') || prof >= 0) &&
    roll < 0.085
  )
    return {
      id: 'leave',
      face: 'agent',
      title: '球衣换围裙',
      text:
        '林鹿拿到一间倒闭的' +
        shop +
        '。欠条背面有你小时候练球的地址。接手得放弃本季门票战，' +
        (s.tour ? '本季将无法争冠。' : '可能错过争冠。') +
        (has(s, 'owner') ? '球馆股东可以免押金。' : '老板只收五万押金。'),
      left: [
        s.tour ? '暂别本季，接手' : '暂停一场，接手',
        { cash: has(s, 'owner') ? 0 : -5, role: -8, health: 12 },
        '你的名字从门票战划掉了。第一天没有顾客，只有路野来借一把椅子。',
      ],
      right: [
        '让路野开店',
        { rival: 9, mind: 5 },
        '你留队打门票战。路野把店名改成「只卖给输家」，等你下场光顾。',
      ],
    }
  if (t >= 40 && t <= 47 && has(s, 'back') && !done('graduates'))
    return {
      id: 'graduates',
      face: 'street',
      title: shop + '全员入选',
      text:
        (has(s, 'pupils') ? '那群学徒拿着第六把椅子' : '买过期图的对手带着原班人马') +
        '打穿街区联赛。财团提出买下招牌，条件是把你从创始人名单抹掉。' +
        (has(s, 'trainer') ? '队里的年轻人都在等你表态。' : '路野把笔悄悄藏在身后。'),
      left: [
        '留给街坊',
        { fame: 12, teamplay: 1, coach: 7 },
        '训练晚班永久免费。第五季每场关键球，学徒们都会替你读防守。',
      ],
      right: [
        '卖掉招牌',
        { cash: 32, rival: -6, agent: 9 },
        '签完字，路野拆走了写着你名字的旧桌板。「招牌卖了，第一堂课可没卖。」',
      ],
    }
  if (t >= 36 && t <= 42 && !done('pact') && !has(s, 'quit') && s.level >= 3 && roll < 0.007)
    return {
      id: 'pact',
      face: 'system',
      title: '系统来收你的左脚',
      text: '你才发现，系统的任务是培养一台投篮机。它递来一瓶虚构影星「苏打小姐」的片场泡泡水。「只吹泡泡，别喝。给你高点干拔，拿突破来换。」',
      left: [
        '签字吹个泡泡',
        { skill: 6, mind: -8 },
        '泡泡飘到篮板上沿才破。你学会高点干拔，冲筐和五外突破被锁。下一场后可以赎回。',
      ],
      right: [
        '当场退货',
        { mind: 12, rebellion: 1 },
        '系统气得改叫你全名。你保住了双脚，顺手从包装纸上撕下一张技能券。',
      ],
    }
  if (has(s, 'bill') && !done('invoice'))
    return {
      id: 'invoice',
      face: 'system',
      title: '左脚申请仲裁',
      text:
        '左脚委托林鹿发来律师函。你可以花两点命运撤销交易，或者让脚永久住在泡泡里。' +
        (has(s, 'token') ? '你还可以拿前世信物撕毁合同，留下一半准星。' : ''),
      left: ['撤销交易', {}, '你踩回地板，高点干拔随泡泡消失。'],
      right: ['保留干拔', { fame: 15, mind: -5 }, '你成为全联盟唯一必须倒着绕开禁区的射手。'],
    }
  if (t >= 48 && t <= 54 && !done('returnLeg') && route(s.start) === 'ticket')
    return {
      id: 'returnLeg',
      face: 'team',
      title: ['街区的球场改名了', '录像带终于接上了', '孩子们把篮筐装了回去', '重力修好了'][s.era],
      text:
        (has(s, 'changed')
          ? '第一季你练的那一攻赢了，录像被当成教材。'
          : '第一季的实验没成为赢球范本，倒成了防守教材。') +
        '今天对手用你的老办法堵你。' +
        (prof >= 0
          ? '下一战可以用「' + vocations[prof] + '」的专属行动。'
          : '路野把第一季的脚印指给你看。'),
      left: ['沿用第一季打法', { mind: 6 }, '熟悉的脚印还在。最后一战再用当年的打法，出手更稳。'],
      right: ['反着打一回', { study: 1 }, '你抹去脚印。最后一战改用相反的打法，防守会慢一步。'],
    }
}

export function extra(
  s: Life,
  a: Action,
): { choice: Choice; cost?: number; style?: 'long' | 'drive' | 'dish' } | undefined {
  if (s.start.story !== 3) return
  if (a === 'legacy' && s.card.id === 'invoice' && has(s, 'token'))
    return {
      choice: ['交出前世信物', { mind: 6 }, '泡泡替你签了字。恢复突破，高点干拔保留一半威力。'],
    }
  if (s.card.id !== 'game') return
  if (a === 'legacy' && has(s, 'memoryPlay') && !has(s, 'spent') && s.turn % 12 === 11)
    return { choice: ['前世掩护 · 远投', {}, ''], style: 'long' }
  const i = profession(s)
  if (
    a === 'signature' &&
    i >= 0 &&
    !has(s, 'used' + Math.floor(s.turn / 12)) &&
    !(i === 2 && debt(s))
  )
    return {
      choice: [['鞋底战术 · 远投', '弱侧接应 · 分球', '镜像脚步 · 2 分'][i], {}, ''],
      style: i === 0 ? 'long' : i === 1 ? 'dish' : 'drive',
      cost: 1,
    }
}
export function branch(s: Life, old: Life, a: Action, notes: string[]) {
  const id = old.card.id,
    left = a === 'left'
  function mark(key: string) {
    if (!has(s, key)) s.flags.push(key)
  }
  if (id === 'archive') mark(left ? 'inside' : 'outside')
  if (id === 'heir') mark(left ? 'memoryPlay' : 'token')
  if (id === 'craft' && left) {
    const i = calling(old)
    mark('path' + i)
    s.achievements.push(vocations[i])
  }
  if (id === 'leave' && left) mark('leave')
  if (id === 'kiosk' && left) mark('pupils')
  if (id === 'back') {
    mark('back')
    mark(left ? 'player' : 'trainer')
  }
  if (id === 'graduates') {
    mark(left ? 'freeCamp' : 'sale')
    s.achievements.push(left ? '街坊的第六人' : '卖不掉的第一课')
  }
  if (id === 'pact') {
    if (left) mark('soldDrive')
    else {
      s.tickets++
      notes.push('技能券 +1')
    }
  }
  if (id === 'invoice' && a !== 'right') {
    mark('redeem')
    if (a === 'legacy') mark('half')
  }
  if (id === 'returnLeg') mark(left ? 'repeat' : 'counter')
  if (id === 'game') {
    if (a === 'signature') mark('used' + Math.floor(s.turn / 12))
    if (a === 'legacy') {
      mark('spent')
      if (s.titles > old.titles) mark('legacyChamp')
    }
    if (debt(old)) mark('bill')
    if (
      s.turn === 7 &&
      route(s.start) === 'ticket' &&
      s.wins > old.wins &&
      a === (has(s, 'inside') ? 'left' : 'right')
    ) {
      mark('changed')
      s.achievements.push('改写街区剧本')
    }
  }
}
export function matchBonus(s: Life, a: Action, style: string, notes: string[]) {
  let n = 0
  function gain(x: number, text: string) {
    notes.push(text)
    n += x
  }
  const move = has(s, 'inside') ? 'drive' : 'long'
  const plan = routePlan(s)
  if (plan && style === plan.move)
    gain(plan.bonus, plan.tag + (plan.bonus < 0 ? ' · 招式被识破' : ' · 预演生效'))
  if (s.turn === 7 && route(s.start) === 'ticket' && style === move)
    gain(0.13, '年代挑战 · 练过的出手')
  if (
    s.turn === 59 &&
    ((style === move && has(s, 'repeat')) ||
      (has(s, 'counter') && style === (move === 'drive' ? 'long' : 'drive')))
  )
    gain(0.14, '第一季的脚印')
  if (a === 'signature') gain(0.13, identity(s) + ' · 专属行动')
  if (a === 'legacy') gain(0.19, '前世掩护 · 遗物耗尽')
  if ((has(s, 'player') && style === 'drive') || (has(s, 'trainer') && style === 'dish'))
    gain(0.075, '第六把椅子')
  if (has(s, 'freeCamp') && s.turn >= 48) gain(0.05, '街坊助阵')
  if (debt(s) && style === 'long') gain(0.26, '高点干拔')
  if (has(s, 'half') && style === 'long') gain(0.13, '泡泡余威')
  return Math.min(0.3, n)
}
export function forkLead(s: Life) {
  const plan = routePlan(s)
  if (plan)
    return (
      plan.tag +
      '，' +
      (plan.move === 'long' ? '远投' : plan.move === 'dish' ? '分球' : '突破') +
      (plan.bonus > 0 ? '有利。' : '易被识破。')
    )
  if (s.turn === 7 && route(s.start) === 'ticket')
    return has(s, 'inside') ? '街区挑战，攻筐有利。' : '街区挑战，远投有利。'
  if (s.turn === 59 && route(s.start) === 'ticket')
    return (has(s, 'inside') !== has(s, 'counter') ? '攻筐' : '远投') + '能破解旧招。'
  if (debt(s)) return '干拔增强，突破被封。'
  if (has(s, 'back') && s.turn === 35) return s.tour ? '' : '复出首战。'
  return ''
}
export function careerEnd(s: Life) {
  if (debt(s)) return '禁区外的泡泡神射手'
  if (has(s, 'freeCamp')) return '第六把椅子的主人'
  if (has(s, 'sale')) return '从街角走出的老板'
  if (has(s, 'legacyChamp')) return '两世同场的冠军'
  if (has(s, 'benchBoss') && has(s, 'changed') && s.titles >= 2) return '把街区打法带上领奖台的人'
  return ''
}
export function voices3(s: Life, a: Action) {
  const left = a === 'left'
  switch (s.card.id) {
    case 'leave':
      return left
        ? '林鹿 · 我替你留好了回程车票。别把围裙穿到发布会上。'
        : '路野 · 先别急着谢我。你的第一杯要按原价买。'
    case 'kiosk':
      return left
        ? '路野 · 我借了五把椅子。多出来那把是谁的？'
        : '林鹿 · 你卖了一张图，也把弱点卖了。'
    case 'back':
      return left ? '队医 · 围裙摘了，护膝别摘。' : '路野 · 我才走了几天，你就有自己的教练组了？'
    case 'graduates':
      return left
        ? '街区晚报 · 今天的训练课不收钱，带把椅子就能上。'
        : '林鹿 · 合同签完了。他们没买走那张桌板。'
    case 'craft':
      return left
        ? '球探手记 · ' + identity(s) + '，这一栏我从没填过。'
        : '林鹿 · 这回我替你推掉了采访。'
    case 'pact':
      return left ? '路野 · 为什么你的脚印只剩弧顶那一对？' : '系统 · 已撤单。别指望还有第二瓶。'
    case 'invoice':
      return a === 'legacy'
        ? '林鹿 · 信物替你付清了违约金。'
        : left
          ? '队医 · 恭喜，你又有两只脚了。'
          : '路野 · 从明天开始，我只守你外线。'
    case 'heir':
      return left
        ? nbaLife(s)
          ? '旧日回声 · 赛季最后一战，记得叫我。'
          : '旧日回声 · 决赛或保级战时，记得叫我。'
        : '旧日回声 · 只要信物还在，交易就有反悔的机会。'
  }
}
