import { firstUnit, home as unit, seasonNo } from './tour.ts'
import { clubProfile } from './clubs7.ts'
import { roll } from './draw.ts'
import type { Life, Start, Finish } from './engine.ts'
import type { Card } from './cards.ts'
import { clubs, issues } from './seasons.ts'

export const nbaLife = (s: Life) => s.era < 3 && s.start.nba !== undefined
export const seasonIndex = (s: Life) => Math.min(4, Math.floor(s.turn / 12))
export const edition = (s: Life) => issues[s.era][seasonIndex(s)]
export function debutClub(start: Start, era: number, fallback: string) {
  if (era === 3 || start.nba === undefined) return fallback
  const list = clubs[era]
  return list[start.nba === -1 ? (start.seed >>> 11) % list.length : start.nba]
}
export function east(era: number, index: number, year: number) {
  if (era === 0) return index < 4 || (year >= 3 && index === 7) || (year === 4 && index === 8)
  return index < (era === 1 ? 11 : 15)
}
export function rivalTeam(s: Life) {
  if (s.tour) {
    const names = clubs[s.era],
      side = east(s.era, names.indexOf(s.team), seasonIndex(s))
    const candidates = names.filter(
      (team, i) => team !== s.team && east(s.era, i, seasonIndex(s)) === side,
    )
    const preferred = names[unit(s)!.rival]
    return candidates.includes(preferred)
      ? preferred
      : candidates[(s.start.seed + seasonNo(s)) % candidates.length]
  }
  const first = debutClub(s.start, s.era, '')
  const list = clubs[s.era]
  const candidates = list.filter(
    (team, i) => team !== first && east(s.era, i, 0) === east(s.era, list.indexOf(first), 0),
  )
  return candidates[s.start.seed % candidates.length]
}
export function offers(s: Life) {
  const list = clubs[s.era]
  const rivals = rivalTeam(s)
  const available = (team: string) => team !== s.team && team !== rivals
  const depth =
    edition(s)
      .stars.map(([i]) => list[i])
      .find(available) ?? list.find(available)!
  const others = list.filter(
    (team) =>
      available(team) &&
      team !== depth &&
      !edition(s)
        .stars.slice(0, 2)
        .some(([i]) => list[i] === team),
  )
  return [depth, others[s.start.seed % others.length]]
}
export function offerCard(s: Life, card: Card): Card {
  if (card.id !== 'phone' || !nbaLife(s)) return card
  const [a, b] = offers(s)
  return {
    ...card,
    text:
      '林鹿把两件球衣挂上门。' +
      a +
      '只给替补席，但关键时刻有人兜底。' +
      b +
      '让你直接首发，决胜球的压力也归你。',
    left: [
      '去' + a + '当替补',
      card.left[1],
      '你从第二阵容起步。' + a + '的轮换深度让你在关键球上多一分把握。',
    ],
    right: [
      '去' + b + '打首发',
      card.right[1],
      b + '把更衣室钥匙交给你。首发到手，关键球少了老将照应。',
    ],
  }
}

// Meetings belong to the fictional life. No private claims or quotes about athletes.
export function guest(s: Life) {
  const list = clubs[s.era]
  const { stars } = edition(s)
  const squad = unit(s)
  if (squad)
    return {
      team: s.team,
      name: firstUnit(s),
      move: '演示了「' + squad.scheme + '」的起手式',
      ally: true,
    }
  const home = stars.find(([i]) => list[i] === s.team)
  const [index, name, move] = home ?? stars[(s.start.seed >>> (seasonIndex(s) * 3)) % stars.length]
  return { team: list[index], name, move, ally: !!home }
}
export function opponent(s: Life, final: boolean) {
  if (s.turn % 12 === 3 && s.arc?.grudge && s.arc.grudge !== s.team) return s.arc.grudge
  if (s.turn % 12 === 7) return rivalTeam(s)
  if (s.tour && s.turn % 12 !== 3) {
    const names = clubs[s.era],
      side = east(s.era, names.indexOf(s.team), seasonIndex(s))
    const dropped = s.log.find((l) => l.turn === s.turn - (s.turn % 12) + 7 && l.finish)?.finish
      ?.matchup?.opponent
    const options = names.filter(
      (t, i) =>
        t !== s.team && t !== dropped && (east(s.era, i, seasonIndex(s)) !== side) === final,
    )
    const finalists = edition(s)
      .stars.map(([i]) => names[i])
      .filter((t) => options.includes(t))
    if (seasonNo(s) < 5 && finalists.length && roll(s.start.seed, s.turn, 805) < 0.55)
      return finalists[0]
    return options[Math.floor(roll(s.start.seed, s.turn, 806) * options.length)]
  }
  const list = clubs[s.era]
  const { stars } = edition(s)
  const star = guest(s)
  if (s.turn % 12 === 3 && !star.ally) return star.team
  if (s.turn % 12 === 3) {
    const options = list.filter((t) => t !== s.team && t !== rivalTeam(s))
    return options[((s.start.seed >>> 9) + seasonIndex(s)) % options.length]
  }
  const side = east(s.era, list.indexOf(s.team), seasonIndex(s))
  if (!final && s.turn % 12 === 11) return rivalTeam(s)
  const historical = list[stars[side ? 1 : 0][0]]
  // A defeated finalist can miss a rematch in this parallel timeline.
  if (
    s.plot &&
    final &&
    s.log.some((l) => l.finish?.champion && l.finish.matchup?.opponent === historical)
  ) {
    const alternatives = list.filter(
      (team, i) => team !== historical && east(s.era, i, seasonIndex(s)) !== side,
    )
    const draw = roll(s.start.seed, s.turn, 333)
    if (draw < 0.7) return alternatives[Math.floor((draw / 0.7) * alternatives.length)]
  }
  return historical
}
export function matchupStar(s: Life, final: boolean) {
  if (!s.tour || !nbaLife(s)) return
  const foe = opponent(s, final)
  const p = clubProfile(s.era, clubs[s.era].indexOf(foe), seasonNo(s))
  const name = p.players[0]
  return { name, scheme: p.scheme, style: p.style, strength: p.strength }
}
export function starScene(s: Life): Card {
  const { name, team, move, ally } = guest(s)
  const previous = [...s.log].reverse().find((line) => line.finish?.meeting?.name === name)?.finish
  const memory = previous
    ? (previous.score[0] > previous.score[1]
        ? '他在战术板上写下你赢球的比分 '
        : '他在战术板上圈出你输掉的那一场 ') +
      previous.score.join('∶') +
      '。'
    : ''
  const route = seasonIndex(s)
  const stage =
    route === 2
      ? ally
        ? '训练结束，' + name + '留下来替你守最后一个回合。他先演示一遍，' + move + '。'
        : '球探带回一页对位笔记。' +
          team +
          '的' +
          name +
          move +
          '。散场后，他把你画的破解图翻转了半圈。'
      : route === 4
        ? ally
          ? name + '把新秀年的你画在板上。他又走了一遍熟悉的路线，' + move + '。'
          : '球员通道里，' +
            team +
            '的' +
            name +
            '认出了你。他像往常一样，' +
            move +
            '。你却看见了当年的自己。'
        : ally
          ? '队内对抗，' + name + move + '。他把球回给你，等你设计最后一攻。'
          : '两队热身只隔一道中线。' + team + '的' + name + move + '。他把滚过界的球递给你。'
  const scripts = [
    [
      '先藏出手点',
      '你等追兵扑过头才接球，练出急停。',
      '约好第二传',
      '你把球交给顺下的人，又跑回了他的视野。',
    ],
    [
      '抢半拍出手',
      '你把接球位置往外移了半步，防守只能扑空。',
      '用视线骗人',
      '你朝篮筐瞄了一眼，队友已经溜到底角。',
    ],
    [
      '借掩护干拔',
      '你让掩护往回挪了一步，投篮线上只剩篮筐。',
      '假投再传',
      '你举球点起防守，队友从他背后消失。',
    ],
    [
      '练反跑接球',
      '你故意慢了两步，再急停折返，甩开追兵。',
      '引来第二个人',
      '你等到第二双鞋踩进禁区，才把球甩到底线。',
    ],
    [
      '复刻第一球',
      '你沿着新秀年的脚印跑了一趟，这次稳稳停在了出手点。',
      '把绝招教出去',
      '你把压箱底的跑位画在白板上，给队友留出最后一投。',
    ],
  ][(route + (s.start.seed % 3)) % 5]
  return {
    id: 'nbaStar',
    face: 'team',
    title: name + ' · ' + (ally ? '并肩' : '交锋'),
    text: stage + memory + '揭幕战，你想赌哪一手？',
    left: [scripts[0], { training: 1, health: -3 }, scripts[1] + '加练消耗体力，揭幕战远投更稳。'],
    right: [scripts[2], { teamplay: 1 }, scripts[3] + '揭幕战分球更稳。'],
  }
}
export function gamePlan(s: Life) {
  if (!nbaLife(s)) return
  if (s.tour) return { ...guest(s), style: undefined }
  if (s.turn % 12 !== 3) return
  const event = s.seen.lastIndexOf('nbaStar')
  if (event < s.turn - 3) return { ...guest(s), style: undefined }
  const player = guest(s)
  const style =
    s.moves.filter((a) => a !== 'draw')[event] === 'left' ? ('long' as const) : ('dish' as const)
  return { ...player, style }
}
export function scouting(s: Life) {
  const plan = gamePlan(s)
  if (!plan || s.tour) return ''
  if (!plan.style) return plan.name + (plan.ally ? '示意你放手打。' : '走上前来领防。')
  return (
    plan.name +
    (plan.ally ? '替你牵制防守。' : '在场上盯着你。') +
    (plan.style === 'long' ? '练过远投。' : '练过分球。')
  )
}
export function followup(f: Finish) {
  const m = f.meeting
  if (!m) return ''
  const won = f.score[0] > f.score[1]
  if (!m.style)
    return (
      m.name +
      (m.ally
        ? won
          ? '指了指你的名字，示意记分员把球留给你。'
          : '在球员通道等你一起回去。'
        : won
          ? '离场时回头看了一眼比分。'
          : '已经开始和队友庆祝。')
    )
  if (f.play !== m.style)
    return (
      m.name +
      (m.ally ? '跟着你改了跑位。' : '先扑向演练的方向。') +
      (won ? '临场变招奏效了。' : '这次变招没能救回比赛。')
    )
  if (!f.hit)
    return (
      m.name +
      (m.ally ? '在散场后陪你多跑了一轮。' : '在技术台调出了那一球，拿手指点了点你的脚步。') +
      '赛前练过的那招没能得分。'
    )
  return (
    m.name +
    (m.ally
      ? won
        ? '把比赛用球塞给你。'
        : '在散场后陪你多跑了一轮。'
      : won
        ? '在技术台要走了这场录像。'
        : '拍了拍记分牌，等你下次来战。') +
    '赛前练的那招打成了。'
  )
}
