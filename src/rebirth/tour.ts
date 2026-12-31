import type { Life, Finish, Action } from './engine.ts'
import type { Card, Choice } from './cards.ts'
import { clubProfile } from './clubs7.ts'
import { clubs } from './seasons.ts'
import { roll } from './draw.ts'

type Phase = '常规赛' | '门票战' | '分区决赛' | '总决赛' | '休赛期'
export type Stage = { team?: string; phase: Phase; wins?: number; exit?: string }
export type Tour = {
  season: Stage
  history: Stage[]
  trust: Record<string, number>
  call?: 'drive' | 'dish' | 'long'
  booked?: boolean
  transfers: number
  injuries: number
  rehab?: boolean
  encore?: boolean
  end?: string
  job?: string
  deal?: 'iron' | 'hearing' | 'school' | 'factory' | 'closed'
  pay: number
  rewind: number
  copies: number
  stolen: number
  chaos: number
  bonus?: 'long' | 'drive' | 'dish'
  returns: number

  wager?: 'lead' | 'relay'
  streak: number
  trustWins: number
  bets: number
}
export const newTour = (): Tour => ({
  season: { phase: '常规赛' },
  history: [],
  trust: {},
  transfers: 0,
  injuries: 0,
  pay: 0,
  rewind: 0,
  copies: 0,
  stolen: 0,
  chaos: 0,
  returns: 0,
  streak: 0,
  trustWins: 0,
  bets: 0,
})
export const seasonNo = (s: Life) =>
  Math.floor(Math.max(0, s.turn - Number(!!s.ending || !!s.arc?.post)) / 12)
export function home(s: Life) {
  if (!s.tour || s.era === 3) return
  return clubProfile(s.era, clubs[s.era].indexOf(s.team), seasonNo(s))
}
export function firstUnit(s: Life) {
  const profile = home(s)
  const squad = profile?.players.filter((name) => name !== profile.coach) ?? [
    '小澪',
    '阿岚',
    '月城队长',
  ]
  return squad[((s.start.seed % squad.length) + seasonNo(s)) % squad.length]
}
export const strength = (s: Life) =>
  home(s)?.strength ??
  (['北境王冠', '月面冠军队'].includes(s.team)
    ? 5
    : s.team === '临湾海盐'
      ? 1
      : 2 + (s.start.seed % 3))
export function summary(s: Life) {
  const r = s.tour!.season
  return (r.wins === undefined ? '' : r.wins + '胜' + (10 - r.wins) + '负 · ') + (r.exit ?? r.phase)
}
export function fixture(s: Life) {
  const d = s.turn % 12,
    phase = s.tour!.season.phase
  return (
    (d === 3 && phase === '常规赛') ||
    (d === 7 && phase === '门票战') ||
    (d === 9 && phase === '分区决赛') ||
    (d === 11 && phase === '总决赛')
  )
}
function out(r: Stage, reason: string) {
  r.phase = '休赛期'
  r.exit = reason
}
export function closeGame(s: Life, f: Finish, notes: string[]) {
  const t = s.tour!,
    r = t.season,
    won = f.score[0] > f.score[1]
  if (!fixture(s)) throw Error('比赛资格异常')
  r.team = s.team
  f.round = r.phase
  if (r.phase === '常规赛') {
    // Nine compressed fixtures plus the actual opener. The knockout is separate.
    const chance =
      0.48 +
      (strength(s) - 3) * 0.077 +
      (s.v.skill - 62) * 0.002 +
      (s.v.role - 35) * 0.001 +
      (s.v.health - 55) * 0.001
    r.wins = Number(won)
    for (let i = 0; i < 9; i++) if (roll(s.start.seed, s.turn, 1400 + i) < chance) r.wins++
    if (r.wins < 4) out(r, '战绩不足 · 无缘季后赛')
    else r.phase = '门票战'
    notes.push('缩编常规赛 · 揭幕战加模拟九场，四胜起争门票')
  } else if (r.phase === '门票战') {
    if (won) r.phase = '分区决赛'
    else out(r, '门票战失利 · 无缘季后赛')
  } else if (r.phase === '分区决赛') {
    if (won) r.phase = '总决赛'
    else out(r, '止步分区决赛')
  } else out(r, won ? '总冠军' : '总决赛惜败')
  notes.push(summary(s) + (r.exit ? ' · 进入休赛期' : ' · 下一场'))
}

export function nextClub(s: Life, deep: boolean) {
  if (s.era === 3)
    return deep
      ? s.team === '北境王冠'
        ? '月面冠军队'
        : '北境王冠'
      : s.team === '临湾海盐'
        ? '白川夜航'
        : '临湾海盐'
  const teams = clubs[s.era]
  const list = teams.filter(
    (name, i) =>
      name !== s.team &&
      clubProfile(s.era, i, seasonNo(s) + Number(s.turn % 12 === 11)).strength >= 4 === deep,
  )
  return (
    list[Math.floor(roll(s.start.seed, s.turn, 1502) * list.length)] ??
    teams.find((name) => name !== s.team)!
  )
}
export function market(s: Life): Card {
  const d = s.turn % 12,
    deep = nextClub(s, true),
    grow = nextClub(s, false)
  const outcome = d === 0 ? s.tour!.history.at(-1)?.exit : s.tour!.season.exit
  const teammate = firstUnit(s)
  const veteran = (s.tour!.trust[teammate] ?? 0) >= 2
  return {
    id: 'market7',
    face: 'agent',
    title: d === 0 ? '总决赛之后 · 新合同' : '自由市场 · 谁拿最后一球',
    text:
      outcome +
      '。' +
      (veteran ? teammate + '还在等你续约。' : s.team + '给你留了位置。') +
      grow +
      '许诺首发，' +
      deep +
      '只缺替补。换队要重新争取战术权。',
    left: [
      '留在主队',
      { role: veteran ? 8 : 4, teamplay: 1, health: 8 },
      '你把球衣留在原来的柜子里。续约保留现有轮换地位。',
    ],
    right: [
      '换队当首发',
      { health: 8, training: 1 },
      grow + '把球交给你。从今天起，输球也得你来解释。',
    ],
  }
}
export const benchOffer: Choice = [
  '转会争冠 · 接受替补',
  { health: 10, study: 1 },
  '你拿起替补背心，去争一枚戒指。',
]
function job(s: Life) {
  const t = s.tour!
  if (t.deal === 'factory' || s.flags.includes('owner')) return '投资人'
  if (t.deal === 'school' || s.flags.includes('trainer') || s.flags.includes('lecture'))
    return '教练'
  if (s.v.party >= 4 || s.flags.includes('column')) return '跨界明星'
  if (s.v.agent >= 45 || t.transfers) return '经纪人'
  return '教练'
}
export function summer(s: Life): Card {
  const v = s.v,
    injured = v.health < 25,
    cut = v.role < 20 && !s.titles
  const seat = job(s),
    why = s.tour!.season.exit
  if (seasonNo(s) >= 7 || s.age + seasonNo(s) >= 39)
    return {
      id: 'farewell7',
      face: 'team',
      title: '最后一双比赛鞋',
      text: why + '。最后一份合同到期。队友在门口等你拍完最后一张合照。',
      left: ['留给学员', { teamplay: 1 }, '你把鞋放在训练馆最矮的架子上。'],
      right: ['带进新工作', { mind: 4 }, '你还要靠它走下一段路。'],
    }
  if (cut || injured || s.age + seasonNo(s) >= 35 || seasonNo(s) >= 4) {
    const team = cut ? nextClub(s, false) : s.team
    return {
      id: cut ? 'waive7' : 'choice7',
      face: 'agent',
      title: cut ? '储物柜被清空了' : injured ? '核磁片上的白线' : '球衣还是工牌',
      text:
        why +
        '。' +
        (cut
          ? '轮换名额被收回。' + team + '肯给你一次试训。'
          : injured
            ? '队医要求放弃下季揭幕战，接受康复。'
            : '再打一年要重新竞争轮换。') +
        '林鹿把另一份工作推到你面前。签下就结束球员生涯。',
      left: [
        injured ? '康复后再战' : cut ? '接受试训' : '争取续约',
        { health: injured ? 28 : 8, role: -3, training: 1 },
        (cut ? '换队从替补起步。' : '你把球鞋重新系紧，等待体检和名单确认。') +
          (injured
            ? s.arc
              ? '如果通过复检，下季揭幕战只能在场边看。'
              : '下季揭幕战只能在场边看。'
            : ''),
      ],
      right: [
        s.arc ? '挂靴 · ' + seat + '邀约' : '退役当' + seat,
        { mind: 6 },
        s.arc
          ? '你把比赛用球交给下一位新人。林鹿准备了两份工作提案。'
          : '你把最后的比赛用球交给下一位新人。下份工作是' + seat + '。',
      ],
    }
  }
  return market(s)
}
export function transfer(s: Life, team: string, starter: boolean, notes: string[]) {
  const t = s.tour!
  if (team !== s.team) {
    s.plot!.future.push('第' + (seasonNo(s) + 1) + '季休赛期 · ' + s.team + ' → ' + team)
    s.team = team
    t.transfers++
    t.streak = 0
    t.wager = undefined
    t.call = undefined
    t.booked = false
    s.v.coach = 30
    s.memory.coach = '新队第一次合练，还得重新争取信任。'
    s.plot!.prospect = undefined
    if (s.story?.bond === 'partner' || s.story?.bond === 'promise') s.story.bond = 'opponent'
    s.flags = s.flags.filter((f) => !['motion', 'mentor', 'space'].includes(f))
    notes.push('换队 · 重置战术、轮换与教练组信任，保留私人关系')
  }
  s.contract = starter ? 'starter' : 'bench'
  s.v.role = starter ? 58 : 23
}
export function summerMove(s: Life, a: Action, notes: string[]) {
  const t = s.tour!,
    id = s.card.id
  if (id === 'farewell7' && a === 'right') t.job = job(s)
  if (id === 'market7' && a !== 'left' && a !== 'hangup')
    transfer(s, nextClub(s, a === 'special'), a === 'right', notes)
  if (id === 'choice7' || id === 'waive7') {
    if (a === 'right') {
      t.job = job(s)
      t.end = s.arc ? '主动挂靴，收到' + t.job + '邀约' : '主动退役，转任' + t.job
    } else {
      if (s.v.health - (s.card.left[1].health ?? 0) < 25) {
        t.rehab = true
        t.injuries++
      }
      if (id === 'waive7') transfer(s, nextClub(s, false), false, notes)
      t.encore = true
    }
  }
}
export function seasonBreak(s: Life, notes: string[]) {
  const t = s.tour!,
    v = s.v,
    n = seasonNo(s) + 1
  if (t.season.phase !== '休赛期') throw Error('未完赛就进入下季')
  t.history.push(t.season)
  t.streak++
  if (s.card.id !== 'game') {
    s.seasonWins = 0
    s.focus += 2
    if (s.flags.includes('owner')) {
      v.cash = Math.min(100, v.cash + 10)
      notes.push('球馆分红 +10 万')
    }
    notes.push('休赛期 · 命运点 +2')
  }
  const nextAge = s.age + n
  const wear = Math.max(0, nextAge - 32) * 2 + Math.max(0, n - 4) * 5
  // A one-year option helps, but does not guarantee another contract.
  const risk =
    (nextAge >= 37 ? 0.27 : 0) +
    (v.health < 24 ? 0.34 : 0) +
    (v.role < 21 ? 0.17 : 0) +
    Math.max(0, n - 4) * 0.17 +
    t.injuries * 0.05 -
    (t.encore ? 0.12 : 0) -
    (s.titles ? 0.06 : 0)
  if (!t.end) {
    if (n >= 8 || nextAge >= 40) t.end = '最后一份合同到期，告别职业赛场'
    else if (
      s.card.id !== 'market7' &&
      (n >= 4 || v.health <= 8 || nextAge >= 35) &&
      roll(s.start.seed, s.turn, 1488) < risk
    )
      t.end =
        v.health < 24
          ? '伤势未通过复检，告别球场'
          : nextAge >= 35
            ? '老将合同到期，挂靴退役'
            : '轮换缩编，未获下一份合同'
  }
  if (t.end) {
    notes.push(t.end)
    return
  }
  if (s.era !== 3 && n <= 5) {
    const idx = clubs[s.era].indexOf(s.team)
    const before = clubProfile(s.era, idx, n - 1)
    const after = clubProfile(s.era, idx, n)
    if (after.coach !== before.coach) notes.push('下季主帅 · ' + after.coach + ' / ' + after.scheme)
    const fresh = after.players.filter((x) => !before.players.includes(x))
    if (fresh.length) notes.push('下季队友 · ' + fresh.join('、'))
    if (n === 5) notes.push('史实窗口结束，进入平行续写')
  }
  if (wear) {
    v.health = Math.max(1, v.health - wear)
    notes.push('年龄与赛季累积损耗')
  }
  t.season = { phase: '常规赛' }
  t.encore = false
  t.call = undefined
  t.wager = undefined
  t.booked = false
}
