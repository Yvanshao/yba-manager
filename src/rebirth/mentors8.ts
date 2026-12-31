import type { Card, Choice } from './cards.ts'
import { gameContext, type Action, type Finish, type Life } from './engine.ts'
import { debt } from './forks.ts'
import { firstUnit, home } from './tour.ts'

// Fictional drills. A mentor must be on the actual roster; the student's own
// moves travel with them even when the original partnership ends.
const lessons = {
  Curry: {
    name: '斯蒂芬·库里',
    title: '跑丢自己的影子',
    drill:
      '库里把球传给你，绕到底角又从另一侧出现。助教数了三遍，纸上还是多出一个人。原来两名防守人都在追同一道影子。',
    direct: '绕两堵墙再投',
    counter: '把追兵带出禁区',
    skill: '双重引力',
    task: '远投和分球换着打，后一球打进',
    reveal: '跑位图上的两个箭头，其实只用了一个人。',
    reward: '下一战可复刻另一招',
  },
  Durant: {
    name: '凯文·杜兰特',
    title: '出手点在屋顶',
    drill:
      '杜兰特让陪练举着长杆封盖。球从杆尖上方掠过。轮到你，陪练把长杆换成了两根。你看见他抬脚跟了。',
    direct: '练高点干拔',
    counter: '点起封盖再突',
    skill: '屋顶单打',
    task: '队友被贴身时，自己出手命中',
    reveal: '球越过第一双手，第二双手才刚抬起来。',
    reward: '取得一次补投权',
  },
  Fox: {
    name: '达龙·福克斯',
    title: '从篮网开始计时',
    drill:
      '福克斯的冲刺赛从对手进球那刻起算。助教刚按下秒表，你们已经推到中线。他用手指在空中画了一条岔路。',
    direct: '沿边线抢跑',
    counter: '长传越过中线',
    skill: '头班快车',
    task: '上一场失利或本场落后时，快攻得手并取胜',
    reveal: '这次连记分员都来不及把上一球写完。',
    reward: '取得一次复刻突破和两点命运',
  },
  Jokic: {
    name: '尼古拉·约基奇',
    title: '把第五个人擦掉',
    drill:
      '约基奇背对篮筐，把战术板上第五个人擦掉。球从他肩头飞过，正好落在被擦掉的那个位置。你该站在哪儿？',
    direct: '到肘区背身发牌',
    counter: '做消失的第五人',
    skill: '盲区坐标',
    task: '把球送进被封锁的传球线，或从收缩的禁区得分',
    reveal: '防守人都盯着你看的地方，没人盯着球要去的地方。',
    reward: '与当场队友直接练成双人战术',
  },
  Jordan: {
    name: '迈克尔·乔丹',
    title: '只打最后一球',
    drill:
      '你和乔丹练单挑。每次出手前，计分员都把比分拨回落后。场边已经排了两队人，轮到你的依然是最后一球。',
    direct: '接管落后的回合',
    counter: '吸引夹击再出球',
    skill: '关灯之前',
    task: '落后时用这手反超或追进加时，最后取胜',
    reveal: '这一次，计分员终于收起了拨分牌。',
    reward: '锁定首发地位，主攻赌约优先',
  },
  Duncan: {
    name: '蒂姆·邓肯',
    title: '篮板上的邮票',
    drill:
      '邓肯在篮板边角贴了一小片胶带。打板、卡位、再补防。训练结束，整块篮板只剩邮票大的地方没有指印。',
    direct: '瞄准玻璃方角',
    counter: '给队友做背掩护',
    skill: '邮票方阵',
    task: '赢下一场加时，或以两分以内的优势守住比赛',
    reveal: '终场那次卡位没上技术统计，却留住了球权。',
    reward: '获得两张技能券，下一次抽取可立即使用',
  },
}
type Key = keyof typeof lessons
type Read = ReturnType<typeof gameContext>
type Style = 'drive' | 'dish' | 'long'
type Drill = { key: Key; counter: boolean; mastered: boolean }
type Return = { team: string; score: string; tried: boolean; hit: boolean }
export type MentorState = {
  drills: Drill[]
  pending?: { key: Key; team: string; proof?: Return }
}
export const emptyMentor = (): MentorState => ({ drills: [] })

export function mentorCard(s: Life): Card | undefined {
  const m = s.arc?.mentor,
    h = home(s)
  if (!m || !h || m.pending || s.tour!.season.exit || s.tour!.rehab || s.tour!.wager) return
  const key = (Object.keys(lessons) as Key[]).find(
    (k) => h.players.includes(lessons[k].name) && !m.drills.some((d) => d.key === k),
  )
  if (!key) return
  const l = lessons[key]
  return {
    id: 'mentor' + key,
    star8: l.name,
    face: 'team',
    title: l.name + ' · ' + l.title,
    text: l.drill + '　' + h.coach + '给你留了一组实战。',
    left: [
      l.direct,
      { training: 1, health: -3 },
      '学会「' + l.skill + '」正手。' + l.task + '，可以揭开手记的夹层。',
    ],
    right: [
      l.counter,
      { study: 1, teamplay: 1 },
      '你选了「' + l.skill + '」变招。' + l.task + '，可以揭开手记的夹层。',
    ],
  }
}

export function mentorReturn(s: Life): Card | undefined {
  const m = s.arc?.mentor,
    p = m?.pending
  if (!m || !p?.proof) return
  const l = lessons[p.key],
    d = m.drills.find((x) => x.key === p.key)!
  const same = s.team === p.team && p.proof.team === p.team && home(s)?.players.includes(l.name)
  const proof = p.proof
  return {
    id: 'mentorReturn' + p.key,
    ...(same ? { star8: l.name } : {}),
    face: same ? 'team' : 'coach',
    title: (same ? l.name + ' · ' : '旧手记 · ') + l.skill,
    text:
      (same ? '你们复盘' : '从旧球袋里翻出' + p.team + '的训练手记，比赛页写着') +
      proof.score +
      '。' +
      (d.mastered
        ? l.reveal
        : proof.tried
          ? proof.hit
            ? '球进了，夹层却没有打开。'
            : '这一球没打进。'
          : '这手还没在比赛里亮相。') +
      (d.mastered ? '要把这招反过来用吗？' : '夹层里透出一行字，' + l.task + '。'),
    left: [
      '保留原招',
      { mind: 5, role: 3 },
      '你圈住了「' + (d.counter ? l.counter : l.direct) + '」。以后换队也能带走。',
    ],
    right: [
      '换成另一手',
      { study: 1 },
      '你把纸翻过来，招式切换为「' + (d.counter ? l.direct : l.counter) + '」。',
    ],
  }
}

// When several schools have been learned the current trial takes precedence.
// Otherwise show the best fit for the possession; ties favour newer lessons.
function readPlay(s: Life, d: Drill, g: Read) {
  const marked = !g.open,
    packed = g.defense === '收缩禁区',
    trapped = g.defense === '包夹持球人'
  const last = [...s.log].reverse().find((l) => l.finish)?.finish
  const previousLoss = !!last && last.score[0] < last.score[1]
  const style: Style = (
    {
      Curry: d.counter ? 'dish' : 'long',
      Durant: d.counter ? 'drive' : 'long',
      Fox: d.counter ? 'dish' : 'drive',
      Jokic: d.counter ? 'drive' : 'dish',
      Jordan: d.counter ? 'dish' : g.down > 2 ? 'long' : 'drive',
      Duncan: d.counter ? 'dish' : 'drive',
    } as const
  )[d.key]
  const match = {
    Curry:
      !!last &&
      ((last.play === 'long' && style === 'dish') || (last.play === 'dish' && style === 'long')),
    Durant: marked,
    Fox: previousLoss || g.down > 0,
    Jokic: style === 'dish' ? marked || trapped || g.defense === '封锁传球路线' : packed,
    Jordan: g.down > 0,
    Duncan: g.down <= 1,
  }[d.key]
  const countered =
    style === 'dish' ? marked : style === 'long' ? g.defense === '扑防外线' : packed || trapped
  return {
    d,
    style,
    match,
    bonus: (match ? 0.24 : 0.09) + (countered ? 0.16 : 0) + (d.mastered ? 0.07 : 0),
  }
}
function selected(s: Life) {
  const m = s.arc?.mentor
  if (!m?.drills.length || s.card.id !== 'game') return
  const g = gameContext(s)
  let best: ReturnType<typeof readPlay> | undefined
  for (const d of m.drills) {
    const play = readPlay(s, d, g)
    if (play.style === 'drive' && debt(s)) continue
    if (m.pending?.key === d.key) return play
    if (!best || play.bonus >= best.bonus) best = play
  }
  return best
}
export function mentorMove(s: Life): { choice: Choice; style: Style } | undefined {
  const p = selected(s)
  if (!p) return
  const l = lessons[p.d.key],
    g = gameContext(s)
  const move = p.style === 'dish' ? '分球' : p.style === 'long' ? '远投' : '冲筐'
  return {
    choice: [
      l.skill +
        ' · ' +
        move +
        ' ' +
        (p.style === 'drive' ? 2 : g.shot) +
        ' 分' +
        (p.match ? ' ↑' : ''),
      {},
      '',
    ],
    style: p.style,
  }
}
export function mentorBonus(s: Life, a: Action, style: string, notes: string[]) {
  if (a !== 'mentor') return 0
  const p = selected(s)
  if (!p || p.style !== style) return 0
  const l = lessons[p.d.key]
  notes.push(l.skill + ' · ' + (p.d.counter ? l.counter : l.direct) + (p.match ? '，抓住时机' : ''))
  return p.bonus
}

export function mentorStep(s: Life, old: Life, a: Action, f: Finish | undefined, notes: string[]) {
  const m = s.arc?.mentor
  if (!m || a === 'draw') return
  const id = old.card.id
  if (id.startsWith('mentorReturn') && m.pending) {
    const d = m.drills.find((x) => x.key === m.pending!.key)!
    if (a === 'right') d.counter = !d.counter
    m.pending = undefined
    return
  }
  if (id.startsWith('mentor')) {
    const key = id.slice(6) as Key
    const l = lessons[key]
    m.drills.push({ key, counter: a === 'right', mastered: false })
    m.pending = { key, team: old.team }
    s.tour!.booked = false
    s.tour!.trust[l.name] = (s.tour!.trust[l.name] ?? 0) + 1
    notes.push(l.name + ' · 合练默契 +1', '比赛解锁 · ' + l.skill)
    return
  }
  if (!f) return
  const p = a === 'mentor' ? selected(old) : undefined
  if (m.pending && !m.pending.proof)
    m.pending.proof = {
      team: old.team,
      score: f.score.join('∶'),
      tried: p?.d.key === m.pending.key,
      hit: f.hit,
    }
  if (!p || p.d.mastered) return
  const won = f.score[0] > f.score[1]
  const key = p.d.key
  const cleared =
    key === 'Duncan'
      ? won && (f.overtime || f.score[0] - f.score[1] <= 2)
      : p.match && f.hit && (!['Fox', 'Jordan'].includes(key) || won)
  if (!cleared) return
  m.drills.find((x) => x.key === key)!.mastered = true
  const l = lessons[key]
  s.achievements.push('夹层手记 · ' + l.skill)
  notes.push(l.reveal)
  const t = s.tour!
  if (home(old)?.players.includes(l.name)) t.trust[l.name] = (t.trust[l.name] ?? 0) + 1
  if (key === 'Curry') t.bonus = f.play === 'dish' ? 'long' : 'dish'
  if (key === 'Durant') t.rewind++
  if (key === 'Fox') {
    t.bonus = 'drive'
    s.focus += 2
  }
  if (key === 'Jokic') {
    const mate = firstUnit(old)
    t.trust[mate] = Math.max(2, t.trust[mate] ?? 0)
    notes.push('肘区暗号交给了' + mate)
  }
  if (key === 'Jordan' && old.tour?.wager !== 'lead') s.v.role = Math.max(58, s.v.role)
  if (key === 'Duncan') s.tickets += 2
  notes.push(l.reward)
}
export function mentorLabels(s: Life): string[] {
  const m = s.arc?.mentor
  if (!m) return []
  return m.drills.map((d) => {
    const l = lessons[d.key]
    return (
      l.name +
      ' · ' +
      l.skill +
      ' / ' +
      (d.counter ? l.counter : l.direct) +
      ' · ' +
      (d.mastered ? '夹层已解锁' : '挑战 · ' + l.task)
    )
  })
}
