import { chapter } from './time8.ts'
import { route } from './routes.ts'
import { nbaLife, rivalTeam } from './nba.ts'
import type { Action, Life } from './engine.ts'
import type { Card } from './cards.ts'

// A thread owns a future scene, never a precomputed outcome. Read the world again on arrival.
type Thread = 'seat' | 'offer' | 'rematch' | 'board' | 'lesson' | 'echo' | 'verdict'
const prompts: Record<Thread, string> = {
  seat: '赶上球队的末班车',
  offer: '两场短约到期前的约定',
  rematch: '同一个暗号，下一次交手',
  board: '教练收走了你的草图',
  lesson: '录像室等一场实战答卷',
  echo: '有人在抄你的脚步',
  verdict: '第二个系统正在结算',
}
export type Story = {
  pending: { id: Thread; due: number; from: number }[]
  bond: 'stranger' | 'promise' | 'sold' | 'partner' | 'opponent'
  test?: 'cut' | 'decoy'
  lastWin?: boolean
  proof?: { won: boolean; used: boolean; turn: number }
  suspended?: Card
  returned?: number
}
export function debut(): Story {
  return { pending: [], bond: 'stranger' }
}
export function threads(s: Life, from?: number) {
  const list =
    s.story?.pending
      .filter((t) => from === undefined || t.from === from)
      .map((t) => '第 ' + chapter(s,t.from) + ' 幕 · ' + prompts[t.id]) ?? []
  for (const t of s.plot?.active ?? [])
    if (from === undefined || t.from === from)
      list.push('第 ' + chapter(s,t.from) + ' 幕 · ' + t.idea.title + ' · 赛后回访')
  if (s.tour && !s.ending) {
    if (s.tour.wager)
      list.push(
        '下一战 · ' + (s.tour.wager === 'lead' ? '主攻成功才能保住首发' : '分球兑现队内约定'),
      )
    if (s.tour.deal === 'hearing') list.push('场外 · 联盟正在审查锅厂合同')
    if (s.tour.booked) list.push('训练 · 已经预约队内合练')
  }
  if (s.plot?.prospect === 'pending') list.push('球探手记 · 推荐信等待新秀登场')
  if (s.start.story === 3 && from === undefined && !s.ending) {
    if (route(s.start) === 'radio' && !s.seen.includes('lastCall'))
      list.push('午夜电台 · 还缺最后一段解说')
    if (route(s.start) === 'shadow' && !s.seen.includes('shadowEnd'))
      list.push('影子球员 · 名单上还有一个你')
    if (s.start.relic && !s.seen.includes('heir')) list.push('前世遗物 · 等待认领')
    if (s.flags.includes('leave') && !s.flags.includes('back'))
      list.push('暂别职业赛 · 门票战后回队')
    if (s.flags.includes('back') && !s.seen.includes('graduates'))
      list.push('第六把椅子 · 街坊们还在训练')
    if (s.flags.includes('soldDrive') && !s.seen.includes('invoice'))
      list.push('系统交易 · 下一战后结算')
  }
  if (s.story?.suspended) list.unshift('中断中 · ' + s.story.suspended.title)
  if (
    (from === undefined || from === 0) &&
    s.flags.includes('ticket') &&
    !s.seen.includes('deadline') &&
    !s.ending &&
    s.card.id !== 'deadline'
  )
    list.push('大橘的退役预告 · 票面日期尚未到')
  return list
}
const worlds = [
  {
    mate: '伊沃',
    bio: '南斯拉夫 · 造船厂联赛转来的中锋，寡言，擅长高位手递手',
    foe: '鲁本',
    scout: '波多黎各 · 从露天场打进巡回赛的后卫，爱赌抢断',
    club: '海峡机车',
    hook: '两分球的年代，长途车票比远投金贵。',
    market: '巡回赛的车票只发给正式队员',
    play: '在罚球线递球后反切',
  },
  {
    mate: '萨米尔',
    bio: '埃及 · 从手球队转行的铁肘大前锋，讲义气，卡位从不退半步',
    foe: '艾托尔',
    scout: '西班牙 · 港口青训出身，爱挑衅，专绕前破坏低位接球',
    club: '铁湾重工',
    hook: '两支豪门囤满中锋，连陪练都得先扛三肘。',
    market: '卫冕队开出一份专扛内线的合同',
    play: '假装要位再溜底线',
  },
  {
    mate: '尼科',
    bio: '阿根廷 · 落选后辗转三国的侧翼，精于算计，擅长底角投射',
    foe: '夸梅',
    scout: '加纳 · 发展联盟抢断王，冷静，专盯传球人的视线',
    club: '湾区潮汐',
    hook: '选秀结束，自由球员的行李还堆在训练馆。',
    market: '自由市场刚开，对家就递来保障合同',
    play: '从底角突切再弹回外线',
  },
  {
    mate: '澪',
    bio: '日本 · 月面低重力联赛归来的控卫，爱冒险，擅长漂移远投',
    foe: '塔内',
    scout: '新西兰 · 退役无人机竞速手，沉迷预判，专封四分弧',
    club: '近地点信标',
    hook: '联盟开放四分弧，轨道球队正在地面抢人。',
    market: '轨道球队愿替他买断地球重力适应期',
    play: '踩着四分弧做反向掩护',
  },
]
const future = {
  ...worlds[3],
  mate: '小澪',
  club: '月城飞鹰',
  hook: '这年的远投，最远能拿四分。',
  market: '月城愿意给他整季合同',
  play: '从远处切进篮下',
}
export const world = (s: Life) =>
  nbaLife(s)
    ? { ...worlds[s.era], club: rivalTeam(s), market: '对面愿意给他一份正式合同' }
    : s.start.story === 3 && s.era === 3
      ? future
      : worlds[s.era]
export const scripted = (id: string) =>
  Object.hasOwn(prompts, id) || id === 'interrupt' || id === 'coachChange'
const has = (s: Life, k: string) => s.flags.includes(k)
const existingCoach = (s: Life) => (has(s, 'mentor') || has(s, 'motion') ? '新教练' : '梁策')
function scene(s: Life, id: Thread | 'interrupt'): Card {
  const { mate, foe, club, hook, market, play } = world(s)
  const st = s.story!
  const promised = st.bond === 'promise',
    partner = st.bond === 'partner'
  const coach = existingCoach(s)
  const duo = has(s, 'duo')
  switch (id) {
    case 'seat':
      return {
        id,
        face: 'team',
        title: '末班车只剩一个座',
        text:
          (has(s, 'ticket')
            ? '你攥着票根追到车站。'
            : s.log.find((l) => l.turn === 0 && l.title !== '技能抽取')?.choice === '找路野单挑'
              ? '路野把你领上队车。'
              : '名单刚封存，队车就要开了。') +
          hook +
          mate +
          '把座位让给你。短约只剩两场，他想让球探看看自己怎么' +
          play +
          '。',
        left: [
          '跟他约个暗号',
          { teamplay: 1, mind: 4 },
          '你在车窗上敲了两下。他也敲了两下。下一场，留意底角。',
        ],
        right: [
          '把跑法卖给球探',
          { cash: 8, agent: 5 },
          '球探付了现钱，把纸塞进' + club + '的信封。' + mate + '在玻璃倒影里看完了全程。',
        ],
      }
    case 'offer': {
      const passed = has(s, 'fed')
      return {
        id,
        face: 'agent',
        title: '短约最后一夜',
        text:
          (promised
            ? passed
              ? '你兑现了暗号，球探反复看那记分球。'
              : '两场了，你一次也没把球给他。'
            : '那张纸兜了个圈，回到了' + mate + '手里。') +
          market +
          '。' +
          mate +
          '把笔递给你。' +
          (duo ? '「连猫都有合同。我呢？」' : '「你愿意给我腾出几分钟？」'),
        left: [
          '让出轮换留人',
          { role: promised && passed ? -5 : -12, mind: 5, teamplay: 1 },
          mate +
            '把车票夹进战术本。' +
            (promised && passed
              ? '他把你让出的一半时间又还了回来。'
              : '他坚持白纸黑字写下出场时间。') +
            '你们约好，转会也一起走。',
        ],
        right: [
          '替他联系对家',
          { role: 7, agent: 5 },
          mate + '签了' + club + '。他和' + foe + '练的第一件事，就是如何断掉你的传球。',
        ],
      }
    }
    case 'rematch':
      return {
        id,
        face: partner ? 'team' : 'rival',
        title: '玻璃响了两下',
        text: partner
          ? club +
            '的' +
            foe +
            '一听暗号就扑向底角。' +
            mate +
            '隔着广告板敲了两下。「' +
            (has(s, 'fed') ? '还记得你第一次给我的那球？' : '上次你分给我上场时间。') +
            '这回让我把人带走。」'
          : mate +
            '穿着' +
            club +
            '的球衣，隔着玻璃敲了两下。「' +
            (has(s, 'leak')
              ? '你卖过我的跑法，我也能卖你的。'
              : '你帮我找到了工作，可没说不准我赢。') +
            '」' +
            foe +
            '已把你的出球路线标红。',
        left: [
          '拿暗号当诱饵',
          { study: 1, skill: 2 },
          '你敲了两下，球却没离手。' + foe + '扑空了。以后碰上这队，冲筐多出半步。',
        ],
        right: [
          '把球交给替补',
          { role: -4, teamplay: 2, coach: 9 },
          '替补们学会了第三声暗号。再碰这队，传球线有了第二个出口。',
        ],
      }
    case 'board':
      return {
        id,
        face: 'coach',
        title: '战术板上少了个人',
        text:
          coach +
          '把你交的第 ' +
          s.v.study +
          ' 份笔记拍在桌上。「五个人拉开，谁抢板？你给我找个第六人？」' +
          (duo ? '大橘从板子背面探出头。' : '你擦掉中锋，画了个空圈。') +
          '下一场，他只借你最后一攻。',
        left: [
          '把空圈留给自己',
          { coach: -4, study: 1 },
          '你让所有人离开禁区。下一场从左侧攻筐，空圈就是你的起跳点。',
        ],
        right: [
          '让空圈吸引包夹',
          { coach: -4, teamplay: 1 },
          '你承诺自己不出手。下一场把球分出去，弱侧会替你掩护。',
        ],
      }
    case 'lesson': {
      const proof = st.proof!
      return {
        id,
        face: 'coach',
        title: proof.used && proof.won ? '教练坐在第一排' : '输赢之外的半秒',
        text:
          '第 ' +
          chapter(s,proof.turn) +
          ' 幕，' +
          (proof.used
            ? proof.won
              ? '空圈战术赢了球。' + coach + '把自己的名字从讲师栏划掉，写上了你。'
              : '你照图跑了，却输了。' + coach + '把录像倒回半秒，五个防守人竟都在看空圈。'
            : '你临场改了主意，' +
              (proof.won ? '球赢了。' : '球输了。') +
              coach +
              '让替补照图重跑，禁区真的空了。') +
          (duo ? '「大橘怎么知道往哪跑？」' : '「能教教我吗？」'),
        left: [
          '全队公开课',
          { coach: 16, role: 6, teamplay: 1 },
          '他把哨子挂在你脖子上。此后面对包夹，分球有了固定接应。',
        ],
        right: [
          '只留给自己',
          { coach: -9, skill: 4 },
          '你折起讲义塞进鞋底。从此对手扑向外线时，你多了一条冲筐的路。',
        ],
      }
    }
    case 'echo':
      return {
        id,
        face: 'night',
        title: '世界冠军来拖地',
        text: '跑了五趟夜场，你终于认出那个拖地的人。他是世界花式拖把赛冠军。地上的水痕，是你上场比赛的全部脚印，唯独多了一步。',
        left: [
          '拜师学那半拍',
          { health: -8, skill: 2, party: 1 },
          '他教你先送肩后挪脚。今后遭遇包夹，冲筐能骗走第二名防守人半拍。',
        ],
        right: [
          '请他带替补训练',
          { cash: 5, coach: 9, teamplay: 1 },
          '整条替补席都学会了擦地急停。今后加时，轮换能多撑一轮。',
        ],
      }
    case 'interrupt':
      return {
        id,
        face: 'system',
        title: '暂停！有人先按了读档',
        text:
          foe +
          '冲进球员通道，手腕上也亮着倒计时。他递来一份已经签好的赛果。「我重打了四十七遍。' +
          (duo
            ? '每次都是那只猫赢。'
            : has(s, 'history')
              ? '每次规则都在变。'
              : '每次都差你最后一球。') +
          '」计时器正在吞掉你们的下一场球。',
        left: [
          '共享一次视野',
          { mind: -7, study: 1 },
          '两个计时器同时归零。下一战你们能互读传球，自己出手却能看穿封堵。',
        ],
        right: [
          '当场砸碎表盘',
          { mind: 7, rebellion: 1 },
          '四十七个比分一起熄灭。下一战无法预读，他也来不及防你的传球。',
        ],
      }
    case 'verdict':
      return {
        id,
        face: 'rival',
        title: '第 48 份赛果',
        text:
          foe +
          '寄来最后一张纸。' +
          (has(s, 'sync') ? '你们共享过一次未来。' : '碎玻璃还粘在信封上。') +
          (has(s, 'echoWin') ? '你赢了，他终于在败方签了名。' : '你输了，他却把奖牌寄给了你。') +
          '背面只有一行字。「还有人记得前四十七次吗？」',
        left: [
          '替他记住',
          { mind: 10, study: 2 },
          '你替四十七场不存在的比赛写了战报。他终于能安稳睡上一觉。',
        ],
        right: [
          '交给体育晚报',
          { fame: 14, agent: 8 },
          '次日，报纸空出了整整四十七个比分栏。球迷开始替你们填写。',
        ],
      }
  }
}

export function nextScene(s: Life, roll: number): Card | undefined {
  const st = s.story!
  if (st.suspended) {
    const card = st.suspended
    delete st.suspended
    st.returned = s.turn
    return card
  }
  const due = st.pending
    .filter((t) => t.due <= s.turn && (t.id !== 'lesson' || st.proof))
    .sort((a, b) => a.due - b.due)[0]
  if (!due) return
  const card = scene(s, due.id)
  // Only interrupt an actual unresolved thread. Never occupy a reserved game or the final deadline.
  if (
    due.id !== 'offer' &&
    s.turn >= 8 &&
    s.turn <= 45 &&
    !s.seen.includes('interrupt') &&
    roll < 0.027
  ) {
    st.suspended = card
    const flash = scene(s, 'interrupt')
    return { ...flash, text: '「' + card.title + '」突然中断。' + flash.text }
  }
  return card
}
export function direct(old: Life, s: Life, a: Action, notes: string[]) {
  const st = s.story!,
    id = s.card.id,
    left = a === 'left',
    path = left || a === 'right'
  st.pending = st.pending.filter((t) => t.id !== id)
  function plan(id: Thread, delay: number) {
    if (!s.seen.includes(id) && !st.pending.some((t) => t.id === id))
      st.pending.push({ id, due: s.turn + delay, from: s.turn })
  }
  function mark(k: string) {
    if (!has(s, k)) s.flags.push(k)
  }
  if (id === 'start') plan('seat', 1)
  if (id === 'seat' && path) {
    st.bond = left ? 'promise' : 'sold'
    if (!left) mark('leak')
    plan('offer', 7)
  }
  if (id === 'offer') {
    st.bond = left ? 'partner' : 'opponent'
    if (!path) notes.push(world(s).mate + '短约到期，自行转投' + world(s).club)
    plan('rematch', 6)
  }
  if (id === 'rematch' && path) mark(left ? 'bait' : 'outlet')
  if (
    s.v.study >= (s.plot ? 4 + (s.start.seed % 5) : s.start.previous?.includes('board') ? 5 : 2) &&
    s.turn < 43 &&
    id !== 'board'
  )
    plan('board', 2)
  if (id === 'board' && path) {
    st.test = left ? 'cut' : 'decoy'
    plan('lesson', 3)
  }
  if (id === 'lesson' && path) {
    mark(left ? 'lecture' : 'private')
    if (st.proof?.used && st.proof.won && left) s.achievements.push('主教练的老师')
  }
  if (s.v.party >= 5 && s.turn < 48 && id !== 'echo') plan('echo', 3)
  if (id === 'echo' && path) {
    mark(left ? 'mop' : 'bench')
    s.achievements.push(left ? '湿地变向大师' : '替补席清洁队')
  }
  if (id === 'interrupt' && path) {
    mark(left ? 'sync' : 'smash')
    plan('verdict', 5)
  }
  if (id === 'verdict' && path) s.achievements.push(left ? '消失的四十七场' : '平行世界通讯员')
  if (id === 'game') {
    st.lastWin = s.wins > old.wins
    if (st.bond === 'promise' && a === 'special') mark('fed')
    if (st.test && !st.proof) {
      const used = a === (st.test === 'cut' ? 'left' : 'special')
      st.proof = { won: s.wins > old.wins, used, turn: s.turn }
      notes.push(used ? '空圈战术已实测' : '临场改招，录像留给教练')
    }
    if (isEcho(s)) {
      if (s.wins > old.wins) mark('echoWin')
      mark('echoPlayed')
    }
  }
}
function isEcho(s: Life) {
  return (has(s, 'sync') || has(s, 'smash')) && !has(s, 'echoPlayed')
}
const duel = (s: Life) => s.turn % 12 === 7 || (!nbaLife(s) && isEcho(s))
export function gameLead(s: Life) {
  const { club, foe, mate } = world(s),
    st = s.story!
  if (s.turn === 59 && route(s.start) !== 'ticket') return ''
  if (s.turn === 59)
    return has(s, 'ticket')
      ? '这一球，上一世你没来得及打。'
      : st.bond === 'partner'
        ? mate + '敲了两下，和末班车上一个节奏。'
        : mate + '从看台发来暗号。'
  return (
    (!s.tour && duel(s) ? club + '的' + foe + '迎上来。' : '') +
    (isEcho(s) ? (has(s, 'sync') ? '视野同步，传球会被读到。' : '表盘已碎，传球有空隙。') : '') +
    (st.test && !st.proof
      ? st.test === 'cut'
        ? '空圈试验，冲筐有掩护。'
        : '空圈试验，试试分球。'
      : '')
  )
}
export function advantage(s: Life, style: string, defense: string, notes: string[]) {
  const st = s.story!,
    pass = style === 'dish',
    drive = style === 'drive'
  let change = 0
  function mod(amount: number, why: string) {
    notes.push(why)
    change += amount
  }
  if (st.test && !st.proof && ((st.test === 'cut' && drive) || (st.test === 'decoy' && pass)))
    mod(0.12, '空圈拉走协防')
  if (pass && st.bond === 'promise') mod(0.07, '车窗暗号')
  if (pass && st.bond === 'partner' && !has(s, 'duo') && !has(s, 'friends'))
    mod(0.07, '短约搭档接应')
  if (duel(s)) {
    if (pass && (st.bond === 'sold' || st.bond === 'opponent') && !has(s, 'outlet'))
      mod(-0.09, '对手认出了暗号')
    if (pass && has(s, 'outlet')) mod(0.09, '第三声暗号')
    if (drive && has(s, 'bait')) mod(0.09, '暗号骗过防守')
  }
  if (pass && has(s, 'lecture') && defense === '包夹持球人') mod(0.08, '公开课接应')
  if (drive && has(s, 'private') && defense === '扑防外线') mod(0.08, '鞋底讲义')
  if (drive && has(s, 'mop') && defense === '包夹持球人') mod(0.13, '湿地变向')
  if (isEcho(s)) {
    if (has(s, 'sync')) mod(pass ? -0.16 : 0.14, pass ? '分球被预读' : '看穿封堵')
    else if (pass) mod(0.15, '计时器失灵')
  }
  return Math.min(0.2, Math.max(-0.2, change))
}
export function reaction(old: Life, s: Life, a: Action, skillName?: string) {
  const { mate, foe } = world(s),
    id = old.card.id,
    coach = existingCoach(s),
    st = s.story!
  if (a === 'draw')
    return skillName
      ? '球探手记 · 「' + skillName + '」一栏我写了三遍。得给他换一份防守报告。'
      : '林鹿 · 连球探的表格都填满了。'
  const left = a === 'left'
  if (id === 'game') {
    const won = s.wins > old.wins
    if (s.turn === 59 && s.titles === old.titles && route(s.start) === 'ticket')
      return (
        mate +
        ' · ' +
        (has(s, 'leak')
          ? '当年那张纸我还留着。今天这一球，谁也买不走。'
          : st.bond === 'partner'
            ? '车在外面等了。这回我给你留了两个座。'
            : '我在对面敲了两下。知道你听得见。')
      )
    if (s.titles > old.titles)
      return (
        s.team +
        '晚报 · ' +
        s.start.name +
        '拿到第 ' +
        s.titles +
        ' 冠。' +
        (a === 'special' && has(s, 'duo') && st.bond !== 'promise'
          ? '领奖台多摆了一盆猫粮。'
          : old.v.role < 40
            ? '当年坐在板凳尽头的人，今天站在正中。'
            : '全城的电车都在鸣笛。')
      )
    if (isEcho(old)) return foe + ' · 这次我不会再把时间拨回去了。'
    if (st.proof?.turn === s.turn)
      return (
        coach +
        ' · ' +
        (st.proof.used ? '把这半秒单独剪出来。' : '你怎么把我借给你的回合改了？') +
        '我在录像室等你。'
      )
    if (a === 'special' && has(s, 'duo') && st.bond !== 'promise')
      return (
        '大橘 · ' +
        (won
          ? [
              '不许再说我是赠品。',
              '今晚头套归你戴，领奖我自己去。',
              '合同得重签。我要求加一条鱼。',
            ][s.wins % 3]
          : [
              '把这球记在我名下。明天再喂我一个。',
              '刚才耳朵挡住视线了。把灯再开一会儿。',
              '别删录像。我想再看一遍脚落在哪。',
            ][Math.floor(s.turn / 4) % 3])
      )
    if (st.bond === 'promise')
      return (
        mate +
        ' · ' +
        (a === 'special'
          ? '我听见了，两下。' + (won ? '这段别剪。' : '我来跟球探解释。')
          : has(s, 'fed')
            ? '上回你传了，这次换我掩护。'
            : '车窗都快敲碎了。')
      )
    if (duel(s))
      return (
        foe +
        ' · ' +
        (has(s, 'bait') && left
          ? '我居然又追着暗号跑了。'
          : won
            ? '下一次我会提前半步。'
            : '你出手前，肩膀先动了。')
      )
    if (!won)
      return (
        coach +
        ' · ' +
        (s.v.coach >= 50
          ? old.v.health < 30
            ? '别加练了。队医说你该休息。'
            : '最后一攻还归你。明早陪我看录像。'
          : s.v.role < 30
            ? '你得重新赢回上场时间。训练馆六点开门。'
            : '明天全队陪你重跑这最后一攻。')
      )
    return has(s, 'friends')
      ? '路野 · 你那一页战术本，我又添了一笔。'
      : s.team + '晚报 · ' + s.start.name + '拿下生涯第 ' + s.wins + ' 场关键战。'
  }
  if (a !== 'left' && a !== 'right' && a !== 'special') return
  if (id === 'start')
    return left
      ? '路野 · 我签字保的你。下次你来守我。'
      : a === 'right'
        ? '大橘 · 别把票洗了。等灯一照，你就明白了。'
        : '梁策 · 我的表慢了十分钟？'
  if (id === 'seat')
    return (
      mate +
      ' · ' +
      (left
        ? [
            '我话少。听见两声，就知道该拆了。',
            '你管传。谁动你，我替你挡。',
            '两场，一次就够。其余的我自己谈。',
            '赌一把？地面上还没人见过这招。',
          ][s.era]
        : '我会记得你开的价。')
    )
  if (a === 'special' && id !== 'contract') return
  if (id === 'ticket')
    return left
      ? '梁策 · 它要是会防挡拆，我就给它一件球衣。'
      : '大橘 · 你连我会用哪只爪投篮都没问。'
  if (id === 'contract')
    return has(s, 'duo') ? '林鹿 · 合同上第一次得留一栏给爪印。' : '大橘 · 下次合照，你自己站。'
  if (id === 'phone' && st.bond === 'partner')
    return mate + ' · 说过一起走。我把两人的车票都买好了。'
  if (id === 'deadline')
    return left ? '大橘 · 售票口还开着。这次你自己挑日期。' : '大橘 · 教练，明天几点训练？'
  if (id === 'offer')
    return mate + ' · ' + (left ? '那副座套我给你留着。' : '下次敲玻璃的时候，我可穿着另一件球衣。')
  if (id === 'board') return coach + ' · 我把战术板拍下来了。赛后咱俩对答案。'
  if (id === 'rematch')
    return (
      mate +
      ' · ' +
      (has(s, 'leak')
        ? '现在我明白了，那张纸上没写你真正想打的球。'
        : left
          ? '我以为你真会传。好一记假动作。'
          : '第三声？你偷偷给暗号加了一拍。')
    )
  if (id === 'lesson')
    return (
      coach + ' · ' + (left ? '明天我坐第一排，别给我留面子。' : '好吧。那我就得想办法防住你。')
    )
  if (id === 'verdict')
    return (
      foe + ' · ' + (left ? '还好你记得。那些球，我一场也没白打。' : '第一个把空白填满的人，是我。')
    )
  if (id === 'echo') return '路野 · 我试了半宿。球馆的地板从来没这么干净过。'
  if (id === 'glitch')
    return '联盟公报 · ' + (left ? '运球计入正式规则，旧赛果保留。' : '各队明日起加练空接。')
  if (id === 'interrupt') return foe + ' · 我头一次不知道明天会发生什么。'
  if (s.v.role >= 78 && old.v.role < 78) return '林鹿 · 还记得那份试训名单吗？现在轮到你挑人了。'
}
export function prophecy(s: Life) {
  const cat = has(s, 'duo')
    ? '大橘从球衣里掏出两张旧票，第二张座位号写着「首发」。'
    : '大橘递来一张拼好的旧票。'
  const echo = has(s, 'lecture')
    ? '你认出那是空圈战术，上一世却没人肯学。'
    : has(s, 'catWin')
      ? '那一世，底角等球的位置根本没有猫。'
      : '背面那行「自愿退役」，竟是你自己的笔迹。'
  return (
    cat +
    '今天就是票上的退役日。它终于说了实话。「上一世，你最后一球还没打，就把自己换下去了。」' +
    echo
  )
}
export function transition(s: Life) {
  if (s.tour?.season.exit) return '休赛期 · ' + s.tour.season.exit
  if (s.card.settle) return '接第 ' + chapter(s,s.card.settle.lead.from) + ' 幕'
  if (s.card.id === 'interrupt') return '紧急插播'
  if (s.story?.returned === s.turn) return '回到被打断的现场'
  const source = s.story?.pending.find((t) => t.id === s.card.id)
  if (source) return '接第 ' + chapter(s,source.from) + ' 幕'
  if (!s.turn) return '试训日'
  if (s.turn % 12 === 0) return '休赛期后'
  if (s.card.id === 'game') return '比赛日'
  if (s.card.id === 'ticket') return '当晚 · 旧票'
  if (s.card.id === 'contract') return '试训结束后'
  if (s.card.id === 'deadline') return '五季前的约定'
  if (s.card.id === 'presscat') return '赛后 · 媒体席'
  return ['赛后几天', '一周后', '几天后', '赛前'][s.turn % 4]
}
