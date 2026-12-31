import { chapter } from './time8.ts'
import type { Action, Life } from './engine.ts'
import type { Card, Choice, Face } from './cards.ts'
import { home } from './tour.ts'
import { guest, seasonIndex } from './nba.ts'
import { lottery, roll } from './draw.ts'

export type Move = 'drive' | 'long' | 'dish'
type Role = 'coach' | 'rival' | 'agent' | 'mascot'
export type Pitch = {
  id: string
  face: Face
  title: string
  actor: string
  conflict: string
  left: string
  right: string
  win: string
  cost: string
  move: Move
  role: Role
  weight: number
}
export type Lead = { idea: Pitch; action: Action; from: number; due: number; move: Move }
export type Plot = {
  prospect?: 'pending' | 'ally' | 'rival'
  active: Lead[]
  links: Record<string, number>
  edges: { id: string; move: Move; until: number; amount: number }[]
  future: string[]
  last: number
}
export function emptyPlot(): Plot {
  return { active: [], links: {}, edges: [], future: [], last: -1 }
}
const moveText = { drive: '攻筐', dish: '分球', long: '远投' }
const origin = ['落选后卫', '街头球手', '板凳球员', '伤愈老将']
const theories = [
  ['雷德·奥尔巴赫', '雷德·奥尔巴赫', '雷德·奥尔巴赫', '亚历克斯·汉纳姆', '比尔·拉塞尔'],
  ['K.C.琼斯', '帕特·莱利', '帕特·莱利', '查克·戴利', '查克·戴利'],
  ['泰伦·卢', '史蒂夫·科尔', '史蒂夫·科尔', '尼克·纳斯', '弗兰克·沃格尔'],
  ['周弦', '安夏', '月城教练组', '卢卡', '安夏'],
]
export function playbook(s: Life) {
  const index = seasonIndex(s)
  const coach = theories[s.era][index]
  const scheme = [
    [
      '抢下篮板立刻长传',
      '中锋把盖帽点向边线',
      '抛开三分思维，冲抢第二落点',
      '中锋在高位吸引协防再分球',
      '球员兼教练在场上指挥补位',
    ],
    [
      '前锋高位策应',
      '抢在防守落位前冲到篮下',
      '两翼快下拉开距离',
      '把突破者逼向协防',
      '外线施压，内线堵截',
    ],
    ['点名换防后的错位', '传球后绕双掩护', '让射手掩护中锋', '用联防保护禁区', '让大个子接管护筐'],
    ['利用四分线牵制', '低重力下延长空接', '反向跑出四分线', '空中换手', '封堵远弧'],
  ][s.era][index]
  return { coach, scheme }
}
const newcomers = [
  { name: '威利斯·里德', team: '纽约尼克斯', year: 1, read: '左手终结和争抢篮板' },
  { name: '斯科蒂·皮蓬', team: '芝加哥公牛', year: 2, read: '长臂侧翼的持球推进' },
  { name: '尼古拉·约基奇', team: '丹佛掘金', year: 0, read: '塞尔维亚中锋的背身传球' },
  { name: '阿岚', team: '月城飞鹰', year: 1, read: '失重时的二次传球' },
]
const partners = [
  ['来自里约的后卫若昂', '贝尔格莱德中锋伊沃', '蒙特利尔的短跑手安娜'],
  ['达喀尔的篮板手穆萨', '大阪录像师森', '雅典接力选手伊莲娜'],
  ['马尼拉街球手安东', '科尔多瓦侧翼尼科', '拉各斯短跑手阿达'],
  ['月城后卫小澪', '火星队医诺瓦', '海底城短跑手黎明'],
]
function featured(s: Life) {
  if (s.era === 3)
    return {
      name: '小澪',
      team: '月城飞鹰',
      ally: s.team === '月城飞鹰',
      move: '用第二次腾空躲掉封盖',
    }
  return guest(s)
}
function pool(s: Life): Pitch[] {
  const list: Pitch[] = []
  function add(
    id: string,
    face: Face,
    role: Role,
    move: Move,
    weight: number,
    title: string,
    actor: string,
    conflict: string,
    left: string,
    right: string,
    win: string,
    cost: string,
  ) {
    list.push({ id, face, role, move, weight, title, actor, conflict, left, right, win, cost })
  }
  const { coach, scheme } = home(s) ?? playbook(s)
  const star = featured(s)
  const y = seasonIndex(s)
  const [guard, staff, sprinter] = partners[s.era]
  const { v } = s
  const rookie = newcomers[s.era]
  const social = v.teamplay > v.training || s.origin === 1
  const injured = v.health < 48 || s.origin === 3
  const risk = v.rebellion + v.party
  const archive = ['球探剪报', '慢放录像带', '剪辑台', '光场回放'][s.era]
  const starLink = s.plot!.links[star.name] ?? 0
  const teammate = star.ally ? '队友' : '对手'
  add(
    'clinic',
    'coach',
    'coach',
    s.era === 0 ? 'dish' : s.era === 1 ? 'drive' : 'long',
    s.system === 2 ? 4 : 2,
    '把教案倒着读',
    coach,
    '你在研究' +
      coach +
      '的球队。白板只剩一句“' +
      scheme +
      '”。助教要你扮演防守人，你却看见一个能反过来用的空位。',
    '抢来战术笔',
    '当一次陪练',
    '漏洞变成了你的战术署名',
    '教练宁可先用熟悉的旧体系',
  )
  add(
    'star',
    'team',
    'rival',
    star.ally ? 'dish' : s.era === 1 ? 'drive' : 'long',
    starLink ? 5 : 3,
    star.ally ? '球星留下的半场' : '中线两端的约定',
    star.name,
    teammate +
      star.name +
      star.move +
      '。' +
      (starLink > 0
        ? '他还记得你给的那张战术纸。'
        : starLink < 0
          ? '他伸出一根手指，要再比一次。'
          : '散场前只剩一组对抗的时间。'),
    '单挑这一招',
    '互换训练笔记',
    '你们的练习被剪进了赛前准备',
    '最后那一步仍慢了半拍',
  )
  add(
    'race',
    'street',
    'rival',
    'drive',
    s.skills.includes(0) || s.origin === 1 ? 4 : 1,
    '跑道横穿罚球线',
    sprinter,
    sprinter + '借球馆练交接棒。起跑线正好压住罚球线。她押一双钉鞋，赌你接球时一定会减速。',
    '不减速接球',
    '请她带全队跑',
    '接力区成了新的挡拆起点',
    '你和传球人的步子撞在了一起',
  )
  add(
    'trial',
    'coach',
    'coach',
    social ? 'dish' : 'drive',
    s.origin === 0 ? 5 : 1,
    '十四秒的饭碗',
    guard,
    guard + '和你都在争最后一班队车。教练只看一回合，两个人里至少有一个得去发底线球。',
    '抢主攻位置',
    '给他画条空切线',
    '轮换名单多了一行你的名字',
    '下一班车依然没有固定座位',
  )
  add(
    'union',
    'agent',
    'agent',
    'long',
    s.origin === 2 || v.cash < 12 ? 4 : 1,
    '赞助费按打铁次数算',
    '经纪人林鹿',
    '一家锅厂给每次投丢的球开价。林鹿没签字。你发现合同里没写必须在正式比赛里投。',
    '开一场打铁公开课',
    '请队友办投篮营',
    '训练馆收到第一笔场租',
    '没人肯为失手付第二笔钱',
  )
  add(
    'rehab',
    'team',
    'coach',
    'dish',
    injured ? 6 : 0,
    '伤病名单上的铅笔字',
    '康复师',
    '队医建议减少起跳。替你守过一个月位置的新人，刚把自己的护膝放在你的柜门边。',
    '争回训练份额',
    '带新人拆解防守',
    '减少起跳也能打出决定性一球',
    '康复计划必须再延长一周',
  )
  add(
    'film',
    'team',
    'agent',
    'long',
    v.study || s.system === 2 ? 4 : 1,
    '倒数第二次触球',
    staff,
    staff + '带来一份' + archive + '。别人都在看绝杀，你发现真正改变防守的是倒数第二个碰球的人。',
    '复原整套跑位',
    '把功劳还给掩护人',
    '这一次掩护者也有了自己的统计栏',
    '分析会把这一球列为了偶然',
  )
  add(
    'bench',
    'rival',
    'rival',
    'drive',
    v.role < 35 ? 3 : 1,
    '首发只打一分钟',
    '队长',
    '队长想把象征性的首发让给你，代价是最后一节替他坐板凳。队医说他近来每天都第一个到训练馆。',
    '赌第一分钟',
    '把收官机会谈回来',
    '教练给了你真正的收官时间',
    '首发和收官，你暂时只能挑一个',
  )
  add(
    'language',
    'street',
    'coach',
    'dish',
    social ? 4 : 1,
    '战术板上的第三种语言',
    guard,
    guard + '听错换防口令，反倒挡住了两个人。教练在催翻译，你想给这个误会起个战术名。',
    '原样再试一遍',
    '教全队用手势',
    '误会成了不用翻译的阵地战',
    '对方先读懂了手势',
  )
  add(
    'system',
    'system',
    'agent',
    (['drive', 'long', 'dish'] as const)[s.system],
    s.flags.includes('quit') ? 0 : 2,
    '系统给错了说明书',
    '系统',
    [
      '训练奖励落在了擦地工的工牌上。擦地工只想知道，为什么你每晚都从同一块地板起跳。',
      '任务要求你让一座空球馆起立。清洁员指着一排会自动折叠的椅子，等你发号施令。',
      '系统给你一份只有助攻、没有得分的未来技术统计。最后一栏的名字被水泡开了。',
    ][s.system],
    '按漏洞刷任务',
    '把奖励分给替补',
    '系统开出了第二份奖励',
    '系统暂时冻结了奖金',
  )
  if (y <= rookie.year && s.turn < 36)
    add(
      'rookie',
      'agent',
      'agent',
      'dish',
      s.system === 2 || s.skills.includes(7) ? 6 : 2,
      '未来的名字写在页边',
      rookie.name,
      '来自未来的档案停在' +
        rookie.name +
        '这一页。你记得' +
        rookie.read +
        '，可当前的球探表里没有这一栏。',
      '押上自己的推荐信',
      '跟踪他的比赛',
      '你提前看到了另一种建队方法',
      '球探把推荐信退回了你手里',
    )
  if (s.turn > 5 && v.fame >= 15)
    add(
      'paper',
      'agent',
      'agent',
      'long',
      3,
      '一张报纸两种标题',
      '体育记者',
      '明早的报纸已经印好两版。一版说你拯救了' +
        s.team +
        '，另一版说你打乱了轮换。记者让你选一版带回更衣室。',
      '押自己的头版',
      '匿名写战术专栏',
      '球迷开始替你记录跑位',
      '更衣室把头版贴在了垃圾桶上',
    )
  if (s.turn > 10 && risk >= 2)
    add(
      'ref',
      'night',
      'rival',
      'drive',
      3,
      '裁判把哨子押给了舞池',
      '退役裁判',
      '舞池里有人用你的转身过掉五台扫地机。退役裁判坚持这是走步，路野却带来了五张防守犯规的判罚单。',
      '重跳争议脚步',
      '让裁判当舞伴',
      '中枢脚被证明没动',
      '你得重新找回落脚点',
    )
  if (s.turn >= 12 && s.skills.length >= 2 && !s.skills.includes(s.skills.includes(5) ? 9 : 8))
    add(
      'forge',
      'system',
      'coach',
      s.skills.includes(5) ? 'long' : 'dish',
      3,
      '两份天赋打起来了',
      '器材师',
      '鞋柜里一只鞋在跑快攻，另一只在等传球。器材师说，只能把两项天赋缝进同一双鞋。',
      '穿着错鞋开练',
      '请队友踩住鞋带',
      '两套节奏叠到了一起',
      '两只脚暂时还说不通',
    )
  if (s.turn >= 24 && v.cash >= 28)
    add(
      'ownerLab',
      'agent',
      'agent',
      'dish',
      2,
      '买下当初拒绝你的球探席',
      '林鹿',
      '一份清算名单里写着曾经划掉你名字的球探工作室。林鹿问，要把它改成训练营，还是留下老球探？',
      '接手训练营',
      '给老球探一份新合同',
      '没人愿意签的球员有了训练场',
      '球探席依旧空着',
    )
  return list
}
export const ideas = [
  'clinic',
  'star',
  'race',
  'trial',
  'union',
  'rehab',
  'film',
  'bench',
  'language',
  'system',
  'rookie',
  'paper',
  'ref',
  'forge',
  'ownerLab',
  'meteor',
] as const
export function pitch(s: Life, first = false): Card | undefined {
  const p = s.plot!
  if (
    !first &&
    ((s.tour ? s.turn >= 89 || s.tour.season.phase === '休赛期' : s.turn > 49) ||
      s.turn - p.last < 3 ||
      p.active.length >= 2 ||
      (s.flags.includes('leave') && !s.flags.includes('back')))
  )
    return
  const r = (k: number) => roll(s.start.seed, s.turn, k)
  const rare =
    !first && s.turn > 8 && s.skills.length > 1 && r(991) < 0.0008 && !s.seen.includes('askmeteor')
  const iron =
    !first &&
    s.arc &&
    s.arc.misses >= 2 &&
    roll(s.start.seed, 0, 2990) < 0.19 &&
    !s.seen.includes('askunion')
      ? pool(s).find((x) => x.id === 'union')
      : undefined
  if (
    !first &&
    !rare &&
    !iron &&
    r(501) > (s.arc ? (s.turn < 7 ? 0.33 : 0.18) : p.active.length ? 0.17 : 0.36)
  )
    return
  const idea: Pitch | undefined = rare
    ? {
        id: 'meteor',
        face: 'system',
        role: 'rival',
        move: 'long',
        actor: '场馆计时员',
        weight: 1,
        title: '球馆收到一张来自明天的罚单',
        conflict:
          '计时员从计分台下面拽出另一块时钟。它比比赛快一秒，罚单上写着“擅自预支绝杀”。要借这一秒，还是交给板凳席？',
        left: '向明天借一秒',
        right: '把时间让给队友',
        win: '时钟承认你是时间的合法持有人',
        cost: '下一场球要补交利息',
      }
    : (iron ??
      lottery(
        pool(s),
        (a) =>
          s.seen.includes('ask' + a.id)
            ? 0
            : a.weight *
              (s.start.previous?.includes('ask' + a.id) ? 0.2 : 1) *
              (s.v[a.role] >= 45 ? 1.35 : 1),
        r(502),
      ))
  if (!idea) return
  const opposing = idea.move === 'dish' ? 'long' : 'dish'
  const intent: Record<string, [string, string]> = {
    clinic: ['你将防守人的站位往内挪了半步。', '你亲自扮演弱侧防守人，找到了一条反跑路线。'],
    star: ['你把场边的计分板拨回零。', '两张战术纸背面都多了一条新路线。'],
    race: ['你用接力棒代替篮球，冲出第一步。', '队友开始在你减速之前接球。'],
    trial: ['你踩在边线上等发球。', '空切成功，队车上有人给你挪出了座位。'],
    union: [
      '锅厂拉来一车没开刃的新锅，场馆靠回声判断打铁。',
      '你把围裙发给队友，一起给孩子示范投篮。',
    ],
    rehab: ['队医只给八分钟，你把起跳次数减半。', '新人把护膝收回去，换了两条新的。'],
    film: ['你在地板上画全了五双鞋印。', '掩护人盯着写有自己名字的那页看了好久。'],
    bench: ['你申请了第一次战术。', '队长愿意承担第一轮夹击。'],
    language: ['翻译故意把刚才那句话又说错了一遍。', '全队举手过了一遍跑位。'],
    system: ['任务进度从零跳到了负一。', '系统第一次给替补席开了账户。'],
    rookie: ['你把自己的名字签在了球探报告的空白栏。', '你把观察重点改成了无球和视野。'],
    paper: ['你在预印版上亲手签了名。', '你给编辑寄了一张匿名战术图。'],
    ref: ['你用鞋跟踩住了争议点。', '裁判终于承认领舞比吹罚更难。'],
    forge: ['两只鞋临时同意跟着同一只手走。', '队友把两根鞋带系成了一个结。'],
    ownerLab: ['你掏出二十万，收购了工作室。', '旧球探把当年划掉的名字一个个抄回来。'],
    meteor: ['计时台多了一枚红色的秒针。', '替补席同时听见一声只有他们能听见的哨响。'],
  }
  const [firstResult, secondResult] = intent[idea.id]
  return {
    id: 'ask' + idea.id,
    face: idea.face,
    title: idea.title,
    text: (first ? s.team + ' · ' + origin[s.origin] + '。' : '') + idea.conflict,
    left: [
      idea.left,
      {
        training: 1,
        health: -4,
        skill: 1,
        ...(idea.id === 'ownerLab'
          ? { cash: -20 }
          : idea.id === 'paper'
            ? { fame: 6 }
            : idea.id === 'rehab'
              ? { role: 5 }
              : idea.id === 'system'
                ? { rebellion: 1 }
                : idea.id === 'rookie'
                  ? { study: 1 }
                  : {}),
      },
      firstResult + '下一场' + moveText[idea.move] + '更稳，' + idea.actor + '会看最后一球。',
    ],
    right: [
      idea.right,
      {
        teamplay: 1,
        [idea.role]: 5,
        ...(idea.id === 'rehab'
          ? { health: 12 }
          : idea.id === 'union'
            ? { cash: 5 }
            : idea.id === 'film'
              ? { study: 1 }
              : idea.id === 'bench'
                ? { role: 4 }
                : {}),
      },
      secondResult + '下一场' + moveText[opposing] + '更稳，赛后和' + idea.actor + '再碰面。',
    ],
    ...(s.tour && idea.id === 'union'
      ? {
          left: [
            '签按次代言',
            { agent: 4 },
            '签字费六万。以后亲自投丢拿十二万，联盟正在盯这份合约。',
          ] as Choice,
          right: [
            '合办投篮营',
            { cash: 5, teamplay: 1 },
            '你把锅改成传球靶。从今往后，助攻得分就有门票收入。',
          ] as Choice,
        }
      : {}),
    pitch: idea,
  }
}
export const interventions = ['inspect', 'bargain', 'wait', 'contact', 'resist'] as const
export function intervention(s: Life, a: Action): Choice | undefined {
  const idea = s.card.pitch
  if (!idea) return
  if (a === 'inspect' && idea.id !== 'meteor')
    return [
      '查证线索',
      { study: 1, mind: -3 },
      '你查到' +
        idea.actor +
        '真正关心的是' +
        moveText[idea.move] +
        '。下场试这一招，即使投丢也能拿到复盘材料。',
    ]
  if (s.tour && idea.id === 'union' && a === 'bargain')
    return [
      '谈保底',
      { cash: 4, agent: 2 },
      '十万保底到账，亲自投丢再收十二万。联盟要求披露这份合同。',
    ]
  if (a === 'bargain' && ['union', 'paper', 'ownerLab', 'bench', 'film', 'trial'].includes(idea.id))
    return [
      '花 5 万谈保底',
      { cash: -5, agent: 6 },
      '林鹿替你锁住了保底。下场不享受加成，失手后仍可分成。',
    ]
  if (a === 'wait')
    return [
      '先不表态',
      { health: 5, role: -2 },
      '机会先让给别人。等下一场打完，双方会根据赛果自行决定。',
    ]
  if (a === 'contact' && s.v[idea.role] >= 35)
    return [
      '请熟人搭桥',
      { [idea.role]: -7, teamplay: 1 },
      '你用掉一次人情。下一场分球有人接应，失手也有人替你作证。',
    ]
  if (a === 'resist' && idea.id === 'system')
    return ['拒绝这套系统', { mind: 14, rebellion: 2 }, '你关掉任务奖励。接下来用实战成绩谈条件。']
  if (a === 'special' && s.focus > 0 && !s.flags.includes('quit'))
    return [
      s.skills.includes(7) ? '用未来记忆改剧本' : '消耗命运点预演',
      { skill: 1, study: 1 },
      '你多试了一遍。下一战' + moveText[idea.move] + '有额外优势。',
    ]
}
export function due(s: Life): Card | undefined {
  const lead = s.plot!.active.find((l) => l.due <= s.turn)
  if (
    !s.tour?.season.exit &&
    s.plot!.prospect === 'pending' &&
    seasonIndex(s) >= newcomers[s.era].year &&
    s.turn % 12 > 2 &&
    s.turn % 12 < 7
  ) {
    const r = newcomers[s.era]
    return {
      id: 'recruit',
      face: 'team',
      title: '当年那封推荐信，回来了',
      text:
        r.name +
        '拿着你的球探笔记站在门口。' +
        (s.era === 3 ? '在原来的时间线，' : '按历史轨迹，') +
        '他的起点在' +
        r.team +
        '。现在你能用自己的轮换时间，换他和你一起打门票战。',
      left: [
        '分出上场时间',
        { role: -9, teamplay: 2 },
        '你们成了搭档。此后门票战，他可以接最后一传。',
      ],
      right: [
        '让他去对面练级',
        { rival: 10, role: 6 },
        '你保住轮换，却把最懂你的人送给门票战对手。下次别轻易分球。',
      ],
    }
  }
  if (!lead) return
  const { idea: x, action, from, move } = lead
  const game = s.log.find((l) => l.turn > from && l.finish)
  if (!game) return
  const f = game.finish!,
    won = f.score[0] > f.score[1]
  const ok =
    action === 'wait'
      ? won
      : action === 'inspect' ||
        action === 'contact' ||
        action === 'bargain' ||
        (move === f.play && f.hit)
  const collision = s.plot!.active.find((l) => l !== lead)
  const clash = collision && collision.move !== move
  const line =
    action === 'wait'
      ? '你没插手。'
      : action === 'inspect'
        ? '你调出了完整记录。'
        : action === 'contact'
          ? '担保人赶到了。'
          : action === 'bargain'
            ? '保底合同生效。'
            : action === 'resist'
              ? '任务面板已经关闭。'
              : move === f.play
                ? f.hit
                  ? '练过的那一球打成了。'
                  : '你照计划出手，却没能得分。'
                : '你临场换了打法。'
  const text =
    '第 ' +
    chapter(s, from) +
    ' 幕 · ' +
    x.actor +
    '看完 ' +
    f.score.join('∶') +
    ' 的比赛。' +
    line +
    (ok ? x.win : x.cost) +
    '。' +
    (clash ? '但「' + collision.idea.title + '」也要占用同一节训练课。' : '')
  const outcome: Record<string, [string, string]> = {
    clinic: ['把漏洞交给教练组', '留下图纸练反制'],
    star: ['交换最后一攻的笔记', '请他复盘那次错位'],
    race: ['当一次接力队陪练', '重学起跑'],
    trial: ['把名额让给搭档', '跟预备队补训'],
    union: ['把锅厂改成球馆客户', '留下来搬锅'],
    rehab: ['跟新人换一次轮休', '回康复室加练'],
    film: ['把底片交给球探', '逐格找漏掉的人'],
    bench: ['替队长顶一节', '争取下一次轮换'],
    language: ['替新援当翻译', '重新编手势'],
    system: ['把奖励拆给全队', '重交任务记录'],
    rookie: ['将线索卖给球探', '补一份观察报告'],
    paper: ['接受独家采访', '自己写更正稿'],
    ref: ['和裁判开舞步课', '重踩中枢脚'],
    forge: ['退鞋换赞助', '从拆线开始'],
    ownerLab: ['转租球探席', '去训练营当陪练'],
    meteor: ['把秒针退给明天', '替时钟补交一秒'],
  }
  const special: Record<string, string> = {
    rookie: '开启未来球探线',
    forge: '把两项能力熔在一起',
    star: '继续挑战他',
    clinic: '把战术带回队里',
    ownerLab: '转任球员兼球探',
    meteor: '认领那一秒',
    race: '解锁接力第一步',
    system: '索取额外技能券',
    union: '入股训练馆',
    paper: '留下专栏',
    ref: '保留舞步',
  }
  const left: Choice = ok
    ? [
        special[x.id] ?? '把这招练成招牌',
        { skill: 2, role: 3 },
        x.id === 'star'
          ? '你们成了长期对手。他会研究你上次的打法。'
          : '下两场关键战，' + moveText[move] + '获得额外优势。',
      ]
    : [
        outcome[x.id][1],
        { health: -5, training: 2, skill: 2 },
        '付出体力重练。下一战' + moveText[move] + '有补偿加成。',
      ]
  const right: Choice = clash
    ? ['两边一起练', { teamplay: 2, mind: -3 }, '两份计划合并。接下来两场，两种打法都能受益。']
    : x.id === 'star'
      ? ['把笔记送给他', { teamplay: 2, fame: 4 }, '你们约好继续交换战术。以后再遇到他，分球更稳。']
      : [
          outcome[x.id][0],
          {
            cash: ok ? 12 : 4,
            [x.role]: ok ? 8 : 3,
            ...(x.id === 'rehab'
              ? { health: 16 }
              : x.id === 'language'
                ? { teamplay: 2 }
                : x.id === 'paper'
                  ? { fame: 7 }
                  : x.id === 'trial'
                    ? { role: -4 }
                    : x.id === 'system'
                      ? { teamplay: 2 }
                      : {}),
          },
          '你把机会换成了人脉和收入。' + x.actor + '替你结清了这段合作。',
        ]
  return {
    id: 'end' + x.id,
    face: x.face,
    title: clash ? '两份约定撞了车' : ok ? '兑现 · ' + x.title : '代价 · ' + x.title,
    text,
    left,
    right,
    settle: { lead, ok, other: clash ? collision.move : undefined },
  }
}
export function change(s: Life, a: Action, notes: string[]) {
  const p = s.plot!
  const { pitch: x, settle } = s.card
  if (s.tour && x?.id === 'union' && ['left', 'right', 'bargain'].includes(a)) {
    p.last = s.turn
    return
  }
  if (x) {
    const move =
      a === 'right' ? (x.move === 'dish' ? 'long' : 'dish') : a === 'contact' ? 'dish' : x.move
    if (a === 'resist' && !s.flags.includes('quit')) s.flags.push('quit')
    p.active.push({
      idea: x,
      action: a,
      from: s.turn,
      due: s.turn + 4 - (s.turn % 4) + Math.floor(roll(s.start.seed, s.turn, 990) * 4),
      move,
    })
    p.last = s.turn
    notes.push('赛后回访 · ' + x.actor)
  }
  if (s.card.id === 'recruit') {
    const r = newcomers[s.era]
    p.prospect = a === 'left' ? 'ally' : 'rival'
    p.future.push(r.name + (a === 'left' ? '加入' + s.team : '成为门票战对手'))
    p.links[r.name] = a === 'left' ? 1 : -1
  }
  if (!settle) return
  const { lead, ok, other } = settle
  const { idea, move } = lead
  p.active = p.active.filter((t) => t.from !== lead.from)
  const left = a === 'left'
  const edge = (m: Move) =>
    p.edges.push({
      id: idea.title,
      move: m,
      until: s.turn - (s.turn % 4) + (ok || other ? 7 : 3),
      amount: ok ? 0.09 : 0.06,
    })
  if (idea.id === 'star') {
    p.links[idea.actor] = left ? -1 : 1
    notes.push(idea.actor + (p.links[idea.actor] < 0 ? ' · 竞争' : ' · 友谊'))
  }
  if (!left) {
    if (other) {
      edge(move)
      edge(other)
      if (!s.achievements.includes('同时赴两场约')) s.achievements.push('同时赴两场约')
    }
    return
  }
  edge(move)
  if (!ok) return
  if (idea.id === 'paper') {
    s.flags.push('column')
    s.achievements.push('球员专栏作家')
    notes.push('此后赢球时声望额外 +2')
  }
  if (idea.id === 'ref' && !s.skills.includes(2)) {
    s.skills.push(2)
    notes.push('舞池重心')
  }
  if (idea.id === 'system' && !s.flags.includes('quit')) {
    s.tickets++
    notes.push('技能券 +1')
  }
  if (idea.id === 'rookie') {
    const r = newcomers[s.era]
    p.future.push(r.name + ' · 球探报告新增观察项「' + r.read + '」')
    p.prospect = 'pending'
    s.flags.push('scout')
    notes.push('球探手记 · ' + r.name + '，以后分球受益')
  }
  if (idea.id === 'clinic') p.future.push(idea.actor + '的战术在' + s.team + '扎下根来')
  if (idea.id === 'ownerLab') {
    s.flags.push('scout')
    s.achievements.push('球员兼球探')
  }
  if (idea.id === 'meteor') {
    s.flags.push('second')
    s.achievements.push('向明天借一秒')
    notes.push('落后时多一秒调整，余下关键球更稳')
  }
  if (idea.id === 'race') {
    if (!s.skills.includes(0)) s.skills.push(0)
    notes.push('接力第一步 · 获得绝对球感')
  }
  if (idea.id === 'forge') {
    const skill = s.skills.includes(5) ? 9 : 8
    if (!s.skills.includes(skill)) s.skills.push(skill)
    s.achievements.push('错鞋炼金术')
    notes.push(skill === 9 ? '融合 · 全场火力' : '融合 · 节奏欺诈师')
  }
  if (idea.id === 'union' && !s.flags.includes('owner')) s.flags.push('owner')
}
export function boost(s: Life, style: string, down: number, notes: string[]) {
  if (!s.plot) return 0
  let bonus = 0
  for (const t of s.plot.active)
    if (
      !s.log.some((l) => l.turn > t.from && l.finish) &&
      style === t.move &&
      !['wait', 'bargain', 'resist'].includes(t.action)
    ) {
      bonus += t.action === 'special' ? 0.17 : 0.1
      notes.push(t.idea.title + ' · 赛前准备生效')
    }
  for (const edge of s.plot.edges)
    if (s.turn <= edge.until && style === edge.move) {
      bonus += edge.amount
      notes.push(edge.id + ' · 练习生效')
    }
  if (s.turn % 12 === 7 && s.plot.prospect === 'rival' && style === 'dish') {
    bonus -= 0.14
    notes.push(newcomers[s.era].name + ' · 熟悉传球路线')
  }
  if (s.flags.includes('scout') && style === 'dish') {
    bonus += 0.055
    notes.push('球探视野')
  }
  if (s.flags.includes('second') && down > 0) {
    bonus += 0.08
    notes.push('预支一秒')
  }
  if (s.turn % 12 === 3) {
    const star = featured(s)
    const relation = s.plot.links[star.name]
    if (relation === 1 && style === 'dish') {
      bonus += 0.11
      notes.push(star.name + ' · 训练笔记')
    }
    if (relation === -1) {
      const last = [...s.log].reverse().find((l) => l.finish?.meeting?.name === star.name)?.finish
      if (last) {
        bonus += style === last.play ? -0.09 : 0.1
        notes.push(star.name + (style === last.play ? ' · 识破旧招' : ' · 变招奏效'))
      }
    }
  }
  return Math.min(0.23, bonus)
}
export function newMate(s: Life) {
  if (s.plot?.prospect === 'ally' && s.turn % 12 === 7) return newcomers[s.era].name
}
export function guidance(s: Life) {
  if (!s.plot) return ''
  const warning =
    s.turn % 12 === 7 && s.plot.prospect === 'rival'
      ? newcomers[s.era].name + '在对面等你的传球。'
      : s.turn % 12 === 3 && s.plot.links[featured(s).name] === -1
        ? '老对手记得你上一次的打法。'
        : ''
  const plans = s.plot.active
    .filter(
      (t) =>
        !s.log.some((l) => l.turn > t.from && l.finish) &&
        !['wait', 'bargain', 'resist'].includes(t.action),
    )
    .map((t) => moveText[t.move])
  const edges = s.plot.edges.filter((e) => e.until >= s.turn).map((e) => moveText[e.move])
  const all = [...new Set([...plans, ...edges])]
  return warning + (all.length ? '加练优势 · ' + all.join('、') + '。' : '')
}
