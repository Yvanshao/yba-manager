import type { Life, Action } from './engine.ts'
import { roll } from './draw.ts'

export type Job = '球队老板' | '主教练' | '总经理' | '经纪人' | '体育评论员' | '器材商' | '跨界明星'
export type SecondAct = {
  ending: string
  offers: [Job, Job]
  friend: string
  target: string
  job?: Job
  ally?: boolean
  stake?: number
}
const jobs: Record<Job, [string, string, string, string, string, string, string]> = {
  球队老板: [
    '球衣背后的号码变成了收购价',
    '把更衣室交给老队友',
    '试训被裁的球员',
    '昔日搭档替你留下空柜子',
    '落选者打进了揭幕战首发',
    '在球衣背面签下老板的名字',
    '落选者的主场',
  ],
  主教练: [
    '战术板上只有五个板凳球员',
    '请老搭档示范',
    '把战术笔交给新人',
    '当年的暗号被写进全队手册',
    '新人删掉了你最得意的一招，反而拆开了包夹',
    '穿西装的第六人',
    '会被学生打败的老师',
  ],
  总经理: [
    '抽签球里藏着当年的球探评语',
    '请旧搭档带队试训',
    '撤掉身高门槛',
    '试训名单多了三个传球手',
    '一个矮后卫让首发中锋跑出了生涯最快的折返',
    '把默契写进名单的人',
    '量不出的天赋',
  ],
  经纪人: [
    '第一位客户只拿到十天短约',
    '请熟人安排试训',
    '拿佣金买公开赛门票',
    '一段旧录像替新人换到试训',
    '新人的绝杀被全城看见',
    '帮替补打开球馆的人',
    '把冷板凳卖到满座',
  ],
  体育评论员: [
    '直播间点了你最不想回看的那场球',
    '请老搭档还原跑位',
    '把话筒递给观众',
    '空位背后的掩护第一次有了姓名',
    '观众投出的战术竟然比你那一投更好',
    '解说席的最后一传',
    '让看台叫暂停的人',
  ],
  器材商: [
    '第一批篮筐会把球弹回投丢的人手里',
    '请队友调试反弹角度',
    '开放工厂给街区球队',
    '篮圈终于学会传球',
    '清晨的厂房比球馆更热闹',
    '给篮筐装上传球键',
    '整条街的主场',
  ],
  跨界明星: [
    '导演只给你一条拍完绝杀的机会',
    '让老搭档当替身',
    '拍下真正的失手',
    '替身一出场，观众全喊出了他的名字',
    '正片里没有绝杀，只有回去捡球的人',
    '最佳助攻男主角',
    '一镜到底的败者',
  ],
}

const hometown: Record<Job, string> = {
  球队老板: '球馆门口多了一块试训牌，落选的人随时可以再来。',
  主教练: '每周六，孩子们轮流坐上你的教练席。',
  总经理: '球探们收起卷尺，每年都回来办一次公开试训。',
  经纪人: '替补席上的新人都有了一份能读懂的合同。',
  体育评论员: '你把话筒搬进街区，第一位解说嘉宾是当天的替补。',
  器材商: '工厂的篮圈送进了街区球馆，每到清晨就有人来接它的传球。',
  跨界明星: '球馆外墙成了露天银幕，每次放映都有人带球来。',
}
export function retire(s: Life, base: string) {
  if (!s.arc) {
    s.ending = base
    return
  }
  const t = s.tour!,
    a = s.arc
  // A final possession may earn a delivery when there is no remaining basketball day.
  if (a.settle) {
    a.settle = undefined
    a.shares++
    s.log.at(-1)?.changes.push('退役日签收未来包裹 · 原始股 +1')
  }
  if (a.mascot && !s.seen.includes('maskResult8')) {
    s.achievements.push('头套的最后一次助攻')
    s.log.at(-1)?.changes.push('大橘把任务券换成了一张退役合影 · 解锁纪念成就')
  }
  const best = Object.entries(t.trust)
    .sort((a, b) => b[1] - a[1])
    .find(([, v]) => v >= 2)?.[0]
  const friend = best ?? (s.v.rival >= 40 ? '路野' : '林鹿')
  const owner = a.shares >= 2 || (s.flags.includes('owner') && s.v.cash >= 65 && t.transfers > 0)
  const money: Job = owner
    ? '球队老板'
    : t.deal === 'factory' || t.job === '投资人'
      ? '器材商'
      : s.v.agent >= 44 || s.achievements.includes('新人代理资格') || t.job === '经纪人'
        ? '经纪人'
        : t.transfers >= 2
          ? '总经理'
          : '体育评论员'
  const court: Job =
    t.job === '教练'
      ? '主教练'
      : t.job === '经纪人' && money !== '经纪人'
        ? '经纪人'
        : t.job === '跨界明星' || s.v.party >= 3
          ? '跨界明星'
          : t.deal === 'school' || s.v.study >= 5 || s.v.coach >= 60
            ? '主教练'
            : s.titles || a.revenge
              ? '总经理'
              : '经纪人'
  const target = a.acquisition ?? a.discarded ?? a.oldClub ?? s.team
  a.post = { ending: base, friend, target, offers: [money, court === money ? '主教练' : court] }
  s.card = {
    id: 'second8',
    face: 'team',
    title: '终场哨响后，电话还在响',
    text:
      (t.end ?? '退役') +
      '。球员篇「' +
      base +
      '」已写好。' +
      friend +
      '留下一条消息：还有两个位置给你，' +
      money +
      '和' +
      a.post.offers[1] +
      '。要不要翻到下一页？',
    left: ['封存这一生', {}, '你关上储物柜。球场上的故事就写到这里。'],
    right: ['接起电话', {}, '退役没有清空账户。关系、股权和所有旧账，一起到了下一张桌子。'],
  }
}
export function secondStep(s: Life, a: Action) {
  const arc = s.arc!,
    post = arc.post!,
    id = s.card.id,
    left = a === 'left'
  if (!left && a !== 'right') throw Error('请先决定这份邀请')
  const [choice, , reply] = s.card[a]
  const changes: string[] = []
  let result = reply
  if (id === 'second8') {
    if (left) s.ending = post.ending
    else {
      const [one, two] = post.offers
      s.card = {
        id: 'work8',
        face: 'agent',
        title: '第二份职业 · 你带走了什么',
        text:
          '手头 ' +
          s.v.cash +
          ' 万，' +
          arc.shares +
          ' 份器材股权。' +
          post.friend +
          '愿意帮你敲第一扇门。' +
          (one === '球队老板'
            ? '财团出资，目标是' +
              post.target +
              (arc.shares >= 2 ? '。签字将支付两份股权。' : '。签字将出资 45 万。')
            : '从' + s.team + '那场最后的比赛开始，谁还会记住你？'),
        left: [one, {}, '你接下了' + one + '的工作。'],
        right: [two, {}, '你接下了' + two + '的工作。'],
      }
    }
  } else if (id === 'work8') {
    const job = (post.job = post.offers[left ? 0 : 1])
    if (job === '球队老板') {
      if (arc.shares >= 2) {
        arc.shares -= 2
        changes.push('以两份股权入主' + post.target)
      } else if (s.v.cash >= 45) {
        s.v.cash -= 45
        changes.push('收购出资 −45 万')
      } else throw Error('资金不足')
      s.achievements.push('从球员通道走到董事席')
    }
    const [title, u, v, x, y] = jobs[job]
    s.card = {
      id: 'project8',
      face: job === '主教练' ? 'coach' : 'agent',
      title,
      text:
        job +
        ' · ' +
        (job === '球队老板' ? post.target : s.team) +
        '。' +
        post.friend +
        '愿意来帮忙。' +
        (post.friend === '林鹿' ? '这次要靠经纪人的人脉。' : '你们当年的默契还能派上用场。') +
        '独自试新路，项目要花 ' +
        Math.min(s.v.cash, 18) +
        ' 万。',
      left: [u, {}, x + '。'],
      right: [v, {}, y + '。'],
    }
  } else if (id === 'project8') {
    post.ally = left
    const stake = (post.stake = left ? 0 : Math.min(18, s.v.cash))
    if (stake) {
      s.v.cash -= stake
      changes.push('项目投入 −' + stake + ' 万')
    }
    s.card = {
      id: 'echo8',
      face: 'team',
      title: '最后一个签名的位置',
      text:
        result +
        (left ? post.friend + '把合同推回你面前。' : '赞助人想把项目买走。') +
        '留在社区就能保住项目。向联盟申请推广，要看声望、冠军和' +
        (post.ally ? '旧交的支持。' : '先前的投入。'),
      left: ['留在社区', {}, hometown[post.job!]],
      right: ['押上声望', {}, '你让当年的比赛录像替自己做了最后一次陈述。'],
    }
  } else {
    const success =
      left ||
      roll(s.start.seed, s.turn, 8721) <
        Math.min(
          0.94,
          0.25 +
            s.v.fame / 250 +
            s.titles * 0.06 +
            (post.ally ? (post.friend === '林鹿' ? s.v.agent / 550 : 0.21) : post.stake! * 0.012),
        )
    const [, , , , , personal, publicName] = jobs[post.job!]
    s.ending = success
      ? (post.ally ? personal : publicName) + (left ? ' · 街区篇' : ' · 联盟篇')
      : '散场后重新开张的' + post.job
    if (!left)
      result += success
        ? '联盟接纳了方案，下一座城市打来了电话。'
        : '评审拒绝了方案。' + post.friend + '帮你在街角重开。' + hometown[post.job!]
    s.achievements.push('第二人生 · ' + post.job)
    s.plot!.future.push(
      (post.job === '球队老板' ? post.target : s.team) + ' · ' + post.job + ' · ' + result,
    )
  }
  s.seen.push(id)
  s.log.push({
    chapter: s.seen.length,
    turn: s.turn - 1,
    title:
      id === 'second8'
        ? '退役日'
        : id === 'work8'
          ? '第二份职业'
          : id === 'project8'
            ? jobs[post.job!][0]
            : '最后一个签名的位置',
    choice,
    result,
    changes,
  })
  return s
}
