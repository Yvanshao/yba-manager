import type { Life, Action, Finish } from './engine.ts'
import type { Card, Choice } from './cards.ts'
import { firstUnit, home, seasonNo, strength } from './tour.ts'
import { matchupStar } from './nba.ts'
import { roll } from './draw.ts'
import { debt, profession } from './forks.ts'

const moves = { drive: '冲筐', dish: '分球', long: '远投' }
const mark = (list: string[], k: string) => {
  if (!list.includes(k)) list.push(k)
}
const money = (s: Life, n: number) => {
  s.v.cash = Math.min(100, s.v.cash + n)
}
export function tactics(s: Life) {
  const h = home(s)
  if (!h) return
  const name = firstUnit(s)
  const mate = h.players.find((x) => x !== name && x !== h.coach)
  const n = s.tour!.trust[name] ?? 0
  const style = h.style === 'drive' && debt(s) ? 'long' : h.style
  const move = moves[style]
  const other = style === 'dish' ? (debt(s) ? '远投' : '冲筐') : '分球'
  if (
    (Math.abs(n) >= 2 || s.tour!.booked) &&
    !s.flags.includes('duo') &&
    s.story?.bond !== 'promise' &&
    s.plot?.prospect !== 'ally' &&
    s.turn % 12 < 6 &&
    !s.tour!.rehab
  ) {
    const lead =
      h.goal === '争冠'
        ? '教练只肯放一个人进决胜阵容。'
        : h.goal === '培养'
          ? '新人组有机会挑战首发。'
          : '队长要把指挥权交给年轻人。'
    return {
      id: 'captain7',
      face: 'coach',
      title: h.coach + ' · ' + (n < 0 ? '竞争上岗' : '谁叫最后一次暂停'),
      text:
        lead +
        name +
        (n < 0 ? '摆出你曾经拆过的防线。' : '把战术笔递了过来。') +
        '你可以把收官球押在自己身上，赢下个回合就能升位，输则退回替补。也可以把掩护留给他，靠一次分球换两个人的信任。',
      left: ['我来终结', { training: 1 }, '下一场亲自得分且取胜，至少升为首发。否则退回替补。'],
      right: [
        '让队友终结',
        { teamplay: 1 },
        name + '接过战术笔。下场分球命中，默契至少到二，解锁双人战术。',
      ],
    } satisfies Card
  }
  const message =
    h.goal === '争冠'
      ? '收官阵容只留一个位置。'
      : h.goal === '培养'
        ? '新人也能领一套战术。'
        : '首发名单又空了一格。'
  return {
    id: 'unit7',
    face: 'team',
    title: name + ' · ' + (n >= 2 ? '手势还记得吗' : n < 0 ? '争一块战术板' : '最后一组对抗'),
    text:
      h.coach +
      '排出「' +
      h.scheme +
      '」。' +
      h.culture +
      '。' +
      message +
      (mate ? mate + '带第二组。' : '') +
      (n >= 2 ? name + '还记得你上次的暗号。' : name + '要你和他走一遍' + move + '。') +
      '要照做，还是带替补用' +
      other +
      '拆掉它？',
    left: [
      '合练 · ' + move,
      { teamplay: 1, coach: 4, role: h.goal === '争冠' ? 5 : 2 },
      name + '在手腕上画了一个圈。下一战' + move + '有默契，连续合练可叫双人战术。',
    ],
    right: [
      '拆招 · ' + other,
      { training: 1, role: h.goal === '争冠' ? -2 : 6, skill: 1, health: -4 },
      '你把主力打停了。' + h.coach + '同意下一战用' + other + '破局。' + name + '约你再打。',
    ],
  } satisfies Card
}
export const personal = (s: Life) =>
  s.tour &&
  [
    'captain7',
    'farewell7',
    'unit7',
    'market7',
    'choice7',
    'waive7',
    'hearing7',
    'turnstile7',
    'rehab7',
    'camp7',
  ].includes(s.card.id)
export function bulletin(s: Life): Card | undefined {
  const t = s.tour!,
    d = s.turn % 12
  if (t.deal === 'hearing')
    return {
      id: 'hearing7',
      face: 'agent',
      title: '联盟第零条 · 篮筐不能分红',
      text:
        '锅厂已付你' +
        t.pay +
        '万。记者追问，下一次空位到底该不该进？虚构联盟连夜叫停按失手计价，只许卖门票或转做器材。' +
        (s.flags.includes('second') ? '计时员还查到一笔来自明天的打铁。' : ''),
      left: [
        '改办投篮学校',
        { teamplay: 2, agent: 5 },
        '失手从账本上消失。以后每次分球得分，学员都买走一排座位。学校开放陪练。',
      ],
      right: [
        '入股锅厂',
        { cash: 12, role: -7 },
        '你把废锅铸成带刻度的篮筐。每季拿分红，还能把一次失手熔成下一场的瞄准环。',
      ],
    }
  if (
    s.turn > 6 &&
    !t.deal &&
    roll(s.start.seed, s.turn, 1669) < (s.system === 1 ? 0.003 : 0.0008) &&
    !s.seen.includes('turnstile7')
  )
    return {
      id: 'turnstile7',
      face: 'system',
      title: '检票员剪掉了比赛的最后一秒',
      text: '一秒钟落在地上，还在运球。你追到出口，检票员竟是退休后的你。剪口能塞进鞋底，也能拿去锅厂压成一只绝不会弹偏的铁环。',
      left: [
        '藏进鞋底',
        { rebellion: 1 },
        '偷来的时间变成两次补投机会。得分只算一次，淘汰结果不能倒带。',
      ],
      right: [
        '拿去铸环',
        { study: 1 },
        '此后每次亲自投丢，下场可叫校准远投。锅厂也愿意给股东分红。',
      ],
    }

  if (t.booked && home(s) && !t.season.exit) return tactics(s)
  if (
    home(s) &&
    !t.season.exit &&
    (!s.arc ||
      roll(s.start.seed, seasonNo(s), 2987) < 0.75 ||
      home(s)?.players.some((n) => n === '蒂姆·邓肯' || n === '凯文·杜兰特')) &&
    (s.arc
      ? s.arc.seasonDrill !== seasonNo(s)
      : !s.seen.slice(seasonNo(s) * 12).some((id) => ['unit7', 'captain7'].includes(id))) &&
    ((d === 1 && roll(s.start.seed, s.turn, 1661) < 0.54) || d === 2 || d === 5)
  )
    return tactics(s)
  if (
    t.season.exit &&
    seasonNo(s) < 7 &&
    d === 9 &&
    t.deal === 'school' &&
    !s.seen.includes('camp7')
  )
    return {
      id: 'camp7',
      face: 'team',
      title: '落选者也能教冠军',
      text: '季后赛球队来学校租半场。出价最高的人，是你们赛区的球探。你愿意把战术卖给他吗？',
      left: [
        '收租不卖图',
        { cash: 6, teamplay: 2 },
        '学员留下，你从他们的站位里学会一次复刻分球。',
      ],
      right: [
        '签教练意向书',
        { cash: 14, study: 2 },
        '你把第一份教案寄了出去。退役后，学校会为你留一块白板。',
      ],
    }
}
export const systems7 = [
  '破晓 · 输球攒一次补投，下一战可用。配合与加练升级。',
  '混沌 · 反常行为积累三次，随机借到一种绝招。夜场与叛逆升级。',
  '档案 · 看破防守并赢下比赛，复制下一战招式。研究与赢球升级。',
]
export function power(s: Life, action: 'power' | 'copy' | 'tandem' = 'power') {
  if (!s.tour || s.card.id !== 'game') return
  const t = s.tour!,
    name = firstUnit(s)
  const opt = (text: string, style: 'drive' | 'dish' | 'long') => ({
    choice: [text, {}, ''] as Choice,
    style,
  })
  if (action === 'power' && t.rewind) return opt('借一秒 · 远投可补一次', 'long')
  if (action === 'copy' && t.bonus && !(t.bonus === 'drive' && debt(s)))
    return opt('复刻 · ' + moves[t.bonus], t.bonus)
  if (
    action === 'tandem' &&
    (t.trust[name] ?? 0) >= 2 &&
    !s.flags.includes('duo') &&
    s.story?.bond !== 'promise' &&
    !(s.turn % 12 === 7 && s.plot?.prospect === 'ally')
  )
    return opt(name + ' · 双人战术', 'dish')
}
export function teamBonus(s: Life, action: Action, style: string, notes: string[]) {
  if (!s.tour) return 0
  const t = s.tour!
  let n = (strength(s) - 3) * 0.038
  if (style === t.call) {
    n += 0.15
    notes.push('执行合练战术')
  }
  if (action === 'tandem' || action === 'copy') {
    n += action === 'copy' ? 0.27 : 0.18
    notes.push(action === 'copy' ? '复刻成功 · 穿透协防' : '双人战术 · 默契接应')
  }
  return n
}
export function resolve7(s: Life, old: Life, a: Action, f: Finish | undefined, notes: string[]) {
  const t = s.tour!,
    id = s.card.id,
    left = a === 'left'
  const h = home(s),
    name = firstUnit(s)
  if (id === 'market7' && a === 'left' && s.turn % 12 === 0) t.encore = true
  if (id === 'captain7') {
    t.wager = left ? 'lead' : 'relay'
    t.call = left ? (debt(s) ? 'long' : h?.style === 'long' ? 'long' : 'drive') : 'dish'
    t.booked = false
  }
  if (id === 'unit7' && h) {
    t.trust[name] = (t.trust[name] ?? 0) + (left ? 1 : -1)
    t.call = left ? h.style : h.style === 'dish' ? 'drive' : 'dish'
    if (t.call === 'drive' && debt(s)) t.call = 'long'
    t.booked = false
    notes.push(name + ' · 默契 ' + t.trust[name] + ' / 下战' + moves[t.call])
  }
  if (a === 'visit') {
    t.booked = true
    notes.push('合练已排入日程')
  }
  if (id === 'askunion') {
    if (left || a === 'bargain') {
      t.deal = 'iron'
      t.pay = a === 'bargain' ? 10 : 6
      money(s, 6)
      notes.push('锅厂首款 ' + t.pay + ' 万 · 自己失手另付 12 万，满 18 万触发审查')
    } else if (a === 'right') {
      t.deal = 'school'
      notes.push('投篮营 · 此后助攻得分有门票收入')
    }
  }
  if (id === 'hearing7') {
    t.deal = left ? 'school' : 'factory'
    s.plot!.future.push(
      '联盟第零条 · 禁止按投失次数结算，' + (left ? '学校改卖门票' : '锅厂改做训练器材'),
    )
    mark(s.achievements, '篮筐不能分红')
  }
  if (id === 'turnstile7') {
    if (left) t.rewind += 2
    else t.deal = 'factory'
    mark(s.achievements, '被自己检票')
  }
  if (id === 'camp7' && left) t.bonus = 'dish'
  if (id === 'endmeteor' && s.flags.includes('second')) t.rewind++
  const active = !s.flags.includes('quit')
  if (active && s.system === 1) {
    t.chaos += s.v.rebellion - old.v.rebellion + s.v.party - old.v.party
    if (t.chaos >= 3) {
      t.chaos -= 3
      const r = roll(s.start.seed, s.turn, 1770)
      if (r < 0.34) t.rewind++
      else t.bonus = r < 0.67 ? 'dish' : 'long'
      notes.push('混沌错发 · ' + (r < 0.34 ? '借来一秒' : moves[t.bonus!] + '复刻'))
    }
  }
  if (id === 'kiosk') {
    t.season.phase = '休赛期'
    t.season.exit = '暂别联赛 · 无缘季后赛'
    notes.push('本季资格作废 · 下季才能复赛')
  }
  if (id === 'back') t.returns++
  if (f) {
    const won = f.score[0] > f.score[1]
    if (a === 'power') {
      t.rewind--
      t.stolen++
    }
    if (a === 'copy') {
      t.bonus = undefined
      t.copies++
    }
    if (t.wager === 'lead') {
      t.bets++
      if (f.play !== 'dish' && f.hit && won) {
        s.v.role = Math.max(58, s.v.role)
        mark(s.achievements, '把自己写进首发')
        notes.push('兑现主攻承诺 · 锁定首发')
      } else {
        s.v.role = 23
        notes.push('主攻赌约失利 · 退回替补')
      }
    }
    if (t.wager === 'relay' && !(f.play === 'dish' && f.hit && f.target === name))
      notes.push(name + ' · 约定没兑现，未获得双人战术奖励')
    if (t.wager === 'relay' && f.play === 'dish' && f.hit && f.target === name) {
      t.trust[name] = Math.max(2, (t.trust[name] ?? 0) + 2)
      t.trustWins++
      notes.push(name + ' · 解锁双人战术')
    }
    t.wager = undefined
    if (t.call === f.play && won && h) {
      t.trust[name] = (t.trust[name] ?? 0) + 1
      notes.push(name + ' · 兑现跑位，默契 +1')
    }
    t.call = undefined
    if (active && s.system === 0 && !won) {
      t.rewind++
      notes.push('破晓 · 失败转化为一次补投权')
    }
    if (active && s.system === 2 && won && f.hit) {
      const star = matchupStar(old, !!f.matchup?.final)
      const move = star?.style ?? (f.play === 'dish' ? 'long' : 'dish')
      t.bonus = move === 'drive' && debt(s) ? 'long' : move
      notes.push('明日档案 · 复刻' + (star?.name ?? '对手') + '的' + moves[t.bonus])
    }
    if (!f.hit && f.play !== 'dish') {
      if (t.deal === 'iron') {
        money(s, 12)
        t.pay += 12
        t.deal = 'hearing'
        notes.push('锅厂按失手付 12 万 · 联盟传唤')
      } else if (t.deal === 'factory') {
        t.bonus = 'long'
        notes.push('废铁回炉 · 解锁校准远投')
      }
    }
    if (t.deal === 'school' && f.play === 'dish' && f.hit) {
      money(s, 8)
      notes.push('学员包场 · 门票收入 8 万')
    }
  }
  if (s.turn % 12 === 11 && t.deal === 'factory') {
    money(s, 9)
    notes.push('锅厂股息 9 万')
  }
}

export function lockerReply(s: Life, f: Finish) {
  const h = home(s)!
  const name = firstUnit(s)
  const won = f.score[0] > f.score[1]
  if (f.champion) return h.coach + '在冠军合照背面写下了「' + h.scheme + '」。'
  if (s.tour!.wager) return h.coach + '用笔敲了敲你们赛前签过字的那张轮换表。'
  if (f.round === '门票战')
    return won
      ? name + '在白板上把下个对手的名字写大了一倍。'
      : h.coach + '收起分区决赛的战术纸。这一季到此为止。'
  if (f.round === '分区决赛')
    return won
      ? h.coach + '把你画的最后一攻夹进总决赛教案。'
      : name + '回来和你一起拆下场边的分区决赛横幅。'
  return f.play === h.style
    ? h.coach + '把这回合圈进了「' + h.scheme + '」的训练笔记。'
    : name + '把你的变招画给了第二组。'
}
export function finish7(s: Life) {
  const t = s.tour!,
    flags = s.flags,
    v = s.v
  const has = (id: string) => flags.includes(id)
  if (t.job)
    return (
      {
        教练: '从球衣到战术板',
        经纪人: '把板凳席带上谈判桌',
        投资人: '给老东家开支票的人',
        跨界明星: '聚光灯换了球场',
      }[t.job] ?? t.job
    )
  if (has('freeCamp')) return '第六把椅子的主人'
  if (has('sale')) return '从街角走出的老板'
  if (has('benchBoss')) return '穿球衣的主教练'
  if (has('legacyChamp')) return '两世同场的冠军'
  if (debt(s)) return '禁区外的泡泡神射手'
  if (t.deal === 'factory') return '把打铁做成了产业'
  if (s.seen.includes('hearing7') && t.deal === 'school') return '联盟第零条的校长'
  if (has('owner')) return '把主场买下来的人'
  if (has('duo')) return s.titles ? '人猫双核传奇' : '最受欢迎的落选搭档'
  if (s.seen.includes('lastCall')) return s.titles ? '电台里的冠军回声' : '给自己解说的第六人'
  if (s.seen.includes('shadowEnd')) return s.titles ? '影子也有一枚戒指' : '影子的首发席'
  const trust = Math.max(0, ...Object.values(t.trust))
  const build = profession(s)
  const paths: [string, number][] = [
    ['街灯下的无冕之王', s.titles ? 0 : 4],
    ['冠军拼图', s.titles ? 6 : 0],
    ['王朝的缔造者', s.titles >= 3 ? 15 : 0],
    [
      '靠自己夺冠的人',
      has('quit') && s.titles && s.achievements.includes('不靠系统也夺冠') ? 9 : 0,
    ],
    ['一城一生', !t.transfers && t.history.length >= 6 && trust >= 3 ? Math.min(12, trust + 5) : 0],
    [
      '自己写下的首发名单',
      t.bets >= 2 && s.achievements.includes('把自己写进首发') && v.role >= 55 ? 12 : 0,
    ],
    ['陪老队友打到熄灯', t.trustWins >= 2 && t.streak >= 3 ? 13 : 0],
    [
      '跟着球队搬家的第六人',
      t.transfers >= 2 && s.contract === 'bench' && v.role < 55 ? 7 + t.transfers : 0,
    ],
    ['新东家的第一选择', s.contract === 'starter' && v.role >= 55 ? 7 + t.transfers : 0],
    ['输球的时间收藏家', t.stolen >= 3 ? t.stolen + 5 : 0],
    ['偷师全联盟', t.copies >= 3 ? t.copies + 5 : 0],
    ['从病床回到首发', t.injuries && v.role >= 55 ? 11 : 0],
    ['把球交给同一个人', trust >= 4 && v.teamplay >= 6 ? trust + 4 : 0],
    ['穿错鞋的冠军', s.titles && s.achievements.includes('错鞋炼金术') ? 11 : 0],
    ['给教练上课的人', has('lecture') && v.coach >= 55 ? 8 + Number(v.study >= 9) : 0],
    ['比选秀早一步的球探', has('scout') && v.study >= 6 ? 9 : 0],
    ['舞池里的全明星', v.party >= 5 && v.fame >= 40 ? 8 + Math.min(4, v.party - 5) : 0],
    ['宿敌合伙人', has('friends') && v.rival >= 70 ? 11 : 0],
    ['把速度写进规则的人', has('second') || s.seen.includes('turnstile7') ? 14 : 0],
    ['不按剧本打球的人', has('history') && v.rebellion >= 3 ? 11 : 0],
    ['留给下一代的打法', build === 0 && s.skills.length >= 5 ? 10 : 0],
    ['更衣室的队长', build === 1 && v.teamplay >= 8 ? 10 : 0],
    ['联盟异类', build === 2 && v.rebellion >= 5 ? 10 : 0],
    ['在替补席改变比赛', !s.titles && v.role < 30 && v.coach >= 45 ? 6 : 0],
  ]
  return paths.sort((a, b) => b[1] - a[1])[0][0]
}
