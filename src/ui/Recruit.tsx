import { useState, type CSSProperties } from 'react'
import { ArrowRight, ArrowLeft, Handshake, Check, Radio } from 'lucide-react'
import {
  goals,
  agents,
  agentFor,
  newLife,
  clubFit,
  contract,
  switchAgent,
  renewal,
  invitations,
  inviteLimit,
  tryout,
  type Life,
  type Agent,
  type Invite,
} from '../game/agency.ts'
import {
  defaultBio,
  analyze,
  questions,
  comparisons,
  makePlayer,
  validPoints,
  budget,
  badges,
  routes,
  type Bio,
} from '../game/scout.ts'
import { stories, respond } from '../game/life.ts'
import { identity } from '../game/world.ts'
import { labels, skills, positions, styles, best, type Player, type Team } from '../game/league.ts'
import { traits, uniqueNumbers } from '../game/people.ts'
import { createCareer, type Career, type Total } from '../game/season.ts'
import { Modal, Portrait, Emblem } from './Common.tsx'
import { seed } from './Setup.tsx'
import './recruit.css'

type Manage = { c: Career; save: (c: Career) => void }
type Start = { league: Team[]; fantasy: boolean; start: (c: Career) => void }
const steps = ['球员档案', '球探报告', '经纪人市场', '球队邀请']
const skillsText = [
  '冲击禁区 · 强硬对抗',
  '外线投射 · 空间投射',
  '均衡进攻 · 团队传导',
  '压迫防守 · 强硬对抗',
  '收缩禁区 · 强硬对抗',
]
const favors = ['球星驱动', '跑轰提速', '团队传导', '防守争冠', '防守争冠']
const tips = [
  '更容易获得训练双倍成长，优先联系重建球队。',
  '优先争取与打法契合的球队。',
  '关注大市场。参加代言拍摄能获得双倍收入。',
  '试训谈判可能多争取 4 M，也可能被压价 3 M。',
  '主动接触争冠球队和高实力阵容。',
  '谈判能力突出，能在工资空间内提高合同报价。',
]
const signed = (n: number) => (n > 0 ? '+' + n : String(n))

function Choice({
  label,
  items,
  value,
  pick,
}: {
  label: string
  items: readonly string[]
  value: number
  pick: (n: number) => void
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => pick(+e.target.value)}>
        {items.map((v, i) => (
          <option key={i} value={i}>
            {v}
          </option>
        ))}
      </select>
    </label>
  )
}

function Radar({ p }: { p: Player }) {
  function coord(i: number, d: number) {
    const angle = (i * Math.PI * 2) / 5
    return [145 + Math.sin(angle) * d, 123 - Math.cos(angle) * d]
  }
  const polygon = (scale: number[]) => scale.map((v, i) => coord(i, v * 0.8).join(',')).join(' ')
  return (
    <svg
      viewBox="0 0 290 236"
      className="rRadar"
      role="img"
      aria-label={skills.map((k, i) => labels[i] + p[k]).join('，')}
    >
      {[25, 50, 75, 100].map((n) => (
        <polygon key={n} points={polygon(skills.map(() => n))} fill="none" stroke="#384350" />
      ))}
      <polygon
        points={polygon(skills.map((k) => p[k]))}
        fill="currentColor"
        fillOpacity=".19"
        stroke="currentColor"
        strokeWidth="2"
      />
      {skills.map((k, i) => {
        const [x, y] = coord(i, 109),
          [cx, cy] = coord(i, p[k] * 0.8)
        return (
          <g key={k}>
            <circle cx={cx} cy={cy} r="3" fill="currentColor" />
            <text x={x} y={y + 4} textAnchor="middle" fontWeight="bold" fontSize="13" fill="white">
              {labels[i]} {p[k]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function Scouting({ p, s }: { p: Player; s?: Total }) {
  const strong = best(p),
    weak = skills.findIndex((k) => p[k] === Math.min(...skills.map((k) => p[k])))
  return (
    <section className="rSheet">
      <div className="rIdentity">
        <Portrait p={p} color="#c2f658" />
        <div>
          <small>
            {p.pos} / {styles[p.style]} · 潜力 {p.potential}
          </small>
          <h2>{p.name}</h2>
        </div>
        <strong>
          {p.overall}
          <small> OVR</small>
        </strong>
      </div>
      <Radar p={p} />
      <h3>
        {p.signature !== undefined && <span className="lime">{badges[p.signature]}　</span>}
        {labels[strong]}突出 · {labels[weak]}待提升
      </h3>
      <p>
        {routes[weak]}。适合「{favors[strong]}」球队，优先考虑{skillsText[strong]}体系。
      </p>
      <small>风格类比 · 相似度仅作模拟参考</small>
      {comparisons(p, s).map((v) => (
        <details key={v.name} className="rMatch">
          <summary>
            <strong>{v.score}%</strong>　{v.name}　<small>{v.role}</small>
          </summary>
          <p>
            {v.similar}特点接近，{v.diff}差异较大。{v.route}。
          </p>
          <a href={v.url} target="_blank" rel="noreferrer">
            查看照片来源 · Wikimedia Commons ↗
          </a>
        </details>
      ))}
    </section>
  )
}

export function Report({ c }: { c: Career }) {
  const p = c.league[c.team].players[c.hero],
    s = c.totals[p.uid]
  return (
    <div className="recruit">
      <h2>动态球探档案</h2>
      <p>
        {s
          ? '综合本季 ' + s.games + ' 场的出手、助攻、篮板与防守表现。'
          : '首场比赛后，风格类比会随表现更新。'}
        {c.life?.span ? '臂展 ' + c.life.span + ' cm · ' + (c.life.hand ? '左' : '右') + '手。' : ''}
      </p>
      <Scouting p={p} s={s} />
    </div>
  )
}

function buildFields(b: Bio, edit: (v: Bio) => void) {
  const choose = (key: keyof Bio, label: string, items: readonly string[]) => (
    <Choice label={label} items={items} value={+b[key]} pick={(value) => edit({ ...b, [key]: value })} />
  )
  const slider = (key: keyof Bio, label: string, min: number, max: number, unit = '') => (
    <label key={key}>
      <span>
        {label}{' '}
        <b>
          {b[key]}
          {unit}
        </b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={b[key]}
        onChange={(e) => edit({ ...b, [key]: +e.target.value })}
      />
    </label>
  )
  return { choose, slider }
}

function AgentAvatar({ id }: { id: number }) {
  const hair = ['#593940', '#141a2e', '#8e5131', '#32252c', '#9f9ba1', '#111728'][id]
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="44" shapeRendering="crispEdges">
      <path
        fill={['#536b46', '#3c6078', '#76464a', '#874f34', '#5d4e88', '#254c50'][id]}
        d="M0 0h24v24H0z"
      />
      <path fill="#172134" d="M2 24v-5h4v-2h12v2h4v5Z" />
      <path fill="#e2eff3" d="M8 17h8l-4 7Z" />
      <path fill={id % 3 === 0 ? '#c47e57' : '#f8bd89'} d="M6 5h12v8h-2v3h-2v2h-4v-2H8v-3H6Z" />
      <path
        fill={hair}
        d={
          id % 2
            ? 'M5 9V4h3V2h10v2h2v5h-3V6H9v1H7v2Z'
            : 'M4 17V6h2V3h2V2h8v1h2v2h2v12h-3V8h-3V6h-2v2H7v9Z'
        }
      />
      <path fill="#241926" d="M8 10h2v2H8zm6 0h2v2h-2zM11 14h3v1h-3z" />
      {(id === 1 || id === 4) && (
        <path d="M7 9h4v3H7zm6 0h4v3h-4zm-2 1h2" fill="none" stroke="#111725" />
      )}
    </svg>
  )
}

function AgentMarket({
  current,
  id,
  change,
  submit,
  label,
}: {
  current?: Life
  id: number
  change: (i: number) => void
  submit: () => void
  label: string
}) {
  const selected = current?.agent === id ? agentFor(current) : agents[id]
  const stats: [keyof Agent, string][] = [
    ['deal', '谈判'],
    ['network', '人脉'],
    ['growth', '培养'],
    ['eye', '球探'],
    ['fame', '声望'],
    ['charm', '魅力'],
    ['loyalty', '忠诚'],
    ['ambition', '野心'],
  ]
  const locked =
    selected.need > (current?.rep ?? 0)
      ? '需声望 ' + selected.need
      : current?.agent === id && current.term
        ? '当前代理'
        : current?.agentChanged
          ? '本季已签约'
          : ''
  return (
    <div className="rGrid">
      <div className="rList">
        {agents.map((a) => (
          <button key={a.id} aria-pressed={a.id === id} onClick={() => change(a.id)}>
            <AgentAvatar id={a.id} />
            <span>
              {a.name} · {a.type}
              <small>
                {a.company} / {a.fee}% 佣金 / {a.term} 季
              </small>
            </span>
            <b>
              {a.need > (current?.rep ?? 0)
                ? '声望 ' + a.need
                : current?.agent === a.id
                  ? '合作中'
                  : a.rating + ' OVR'}
            </b>
          </button>
        ))}
      </div>
      <article className="rSheet" key={id}>
        <div className="eyebrow">SCOUT / 0{id + 1}</div>
        <h2>
          {selected.name}　{selected.skill}
        </h2>
        <p>
          {selected.age} 岁 · {selected.manner} · {selected.type}
          <br />
          {tips[id]}
        </p>
        <div className="rStats">
          {stats.map(([key, name]) => (
            <div key={name}>
              {name}
              <b>{selected[key]}</b>
              <i style={{ width: selected[key] + '%' }} />
            </div>
          ))}
        </div>
        <p>
          签约 {selected.term} 季 · 佣金 {selected.fee}% · {selected.network >= 80 ? 4 : 3}{' '}
          个初次邀约名额
        </p>
        <button className="primary big" disabled={!!locked} onClick={submit}>
          <Handshake size={18} />
          {locked || label}
        </button>
      </article>
    </div>
  )
}

function ClubOffer({ o, t }: { o: Invite; t: Team }) {
  const { goal } = identity(t)
  return (
    <>
      <div className="row">
        <Emblem id={t.id} size={44} />
        <div>
          <h3>{t.name}</h3>
          <small>
            {o.culture} / {goal} · 实力 {t.overall}
          </small>
        </div>
      </div>
      <div className="rStats">
        <div>
          契合度<b>{o.match}</b>
        </div>
        <div>
          预计时间<b>{o.minutes}′</b>
        </div>
        <div>
          年薪<b>{o.pay} M</b>
        </div>
        <div>
          发展教练<b>{o.mentor}</b>
        </div>
      </div>
      <p>
        {o.scheme} · {o.minutes >= 24 ? '竞争先发' : o.minutes >= 15 ? '重点轮换' : '替补'} · 市场{' '}
        {o.market}/5
        <br />
        同位竞争者 {o.rival}。{o.risk}。
      </p>
    </>
  )
}

function marketAdvice(list: Invite[], l: Life, league: Team[]) {
  if (!list.length) return '暂无合适邀请。'
  const values = list.map(
    (o) => [o.minutes, league[o.club].overall, o.pay, o.market, o.mentor, o.match][l.goal],
  )
  const top = list[values.indexOf(Math.max(...values))]
  return (
    agentFor(l).name +
    '建议优先考察' +
    league[top.club].name +
    '。按「' +
    goals[l.goal] +
    '」目标，这支球队的' +
    [
      '预计出场时间最长',
      '当前整体实力最强',
      '初始报价最高',
      '市场规模最大',
      '发展教练能力最强',
      '战术契合度最高',
    ][l.goal] +
    '，但要注意' +
    top.risk +
    '。'
  )
}

function Offers({
  league,
  fantasy,
  start,
  p,
  b,
  l,
  ticket,
}: { p: Player; b: Bio; l: Life; ticket: number } & Start) {
  const [results, set] = useState<Record<number, ReturnType<typeof tryout>>>({})
  const [refused, reject] = useState<number[]>([])
  const [more, wait] = useState(false)
  const [pending, confirm] = useState<Invite>()
  const all = invitations(p, league, l, ticket).slice(0, inviteLimit(l) + 1)
  const list = all.slice(0, inviteLimit(l) + Number(more)).filter((o) => !refused.includes(o.club))
  function sign(o: Invite) {
    const result = results[o.club],
      roster = structuredClone(league),
      t = roster[o.club]
    if (t.reserves) t.reserves.push(t.players[o.id])
    t.players[o.id] = { ...p, salary: result.pay, years: result.years }
    t.players = uniqueNumbers(t.players)
    const c = createCareer(p.name, o.club, ticket, roster, o.id, fantasy)
    const line =
      agentFor(l).name +
      ' 为你争取到 ' +
      t.name +
      ' 的 ' +
      result.years +
      ' 季合同，年薪 ' +
      result.pay +
      ' M。'
    start({
      ...c,
      trust: Math.max(0, Math.min(7, result.shift)),
      news: [line],
      life: {
        ...l,
        years: result.years,
        locked: true,
        promise: result.minutes,
        span: b.span,
        hand: b.hand,
        energy: b.energy,
        rival: o.rival,
        record: [line],
      },
    })
  }
  return (
    <>
      <h2>来自 {list.length} 支球队的邀请</h2>
      <p>{marketAdvice(list, l, league)} 每队可试训一次，表现影响报价、出场预期及初始信任。</p>
      {!list.length && (
        <p role="alert">没有球队可以提供这个位置或薪资空间。返回档案调整位置，或选择其他联盟。</p>
      )}
      <div className="rOffers">
        {list.map((o) => {
          const t = league[o.club],
            r = results[o.club]
          return (
            <article key={o.club} className="rSheet" style={{ '--stripe': t.color } as CSSProperties}>
              <ClubOffer o={o} t={t} />
              {r ? (
                <div className="rSign" aria-live="polite">
                  <strong>
                    试训 {r.grade} 分 · {r.risk ? '谈判遇阻' : '正式报价'}
                  </strong>
                  <p>
                    {r.years} 季 × {r.pay} M（{signed(r.pay - o.pay)} M）· 预计 {r.minutes} 分钟
                  </p>
                  <button className="primary big" onClick={() => confirm(o)}>
                    查看合同
                  </button>
                </div>
              ) : (
                <>
                  <b>选择试训项目</b>
                  <div className="rDrill">
                    {['得分', '传球', '防守篮板'].map((name, i) => (
                      <button
                        key={i}
                        className="secondary"
                        onClick={() => set({ ...results, [o.club]: tryout(p, o, l, ticket, i) })}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {list.length > 1 && (
                <button className="plain" onClick={() => reject([...refused, o.club])}>
                  婉拒邀请
                </button>
              )}
            </article>
          )
        })}
      </div>
      {!more && all.length > inviteLimit(l) && (
        <button className="secondary" onClick={() => wait(true)}>
          再等一队 · 保留已有报价
        </button>
      )}
      {pending && (
        <Modal title="确认新秀合同" close={() => confirm(undefined)}>
          <ClubOffer
            o={{ ...pending, minutes: results[pending.club].minutes, pay: results[pending.club].pay }}
            t={league[pending.club]}
          />
          <p>
            {results[pending.club].years} 季合同 · 经纪人 {agentFor(l).name} 收取 {agentFor(l).fee}%
            佣金。接替 {league[pending.club].players[pending.id].name}{' '}
            的轮换席位，实际出场时间由教练决定。
          </p>
          <button className="primary big" onClick={() => sign(pending)}>
            确认签约 <Check size={18} />
          </button>
        </Modal>
      )}
    </>
  )
}

export function Recruit({ league, fantasy, start }: Start) {
  const [ticket] = useState(seed)
  const [b, edit] = useState(defaultBio)
  const [page, move] = useState(0)
  const [agent, change] = useState(0)
  const [goal, plan] = useState(0)
  const [custom, adjust] = useState<number[]>()
  const { choose, slider } = buildFields(b, edit)
  const report = analyze(b)
  const points = custom ?? report.points
  const left = budget - points.reduce((n, x) => n + x, 0)
  const valid = validPoints(points)
  const p = makePlayer(b, valid ? points : report.points)
  function go(i: number) {
    move(i)
    window.scrollTo(0, 0)
  }
  return (
    <div className="recruit">
      <div className="rSteps">
        {steps.map((name, i) => (
          <div key={name} aria-current={page === i ? 'step' : undefined}>
            <b>0{i + 1}</b>
            {name}
          </div>
        ))}
      </div>
      {page > 0 && (
        <button className="plain" onClick={() => go(page - 1)}>
          <ArrowLeft size={15} />
          返回{steps[page - 1]}
        </button>
      )}
      <div key={page} className="rEnter">
        {page === 0 ? (
          <div className="rGrid">
            <section>
              <h2>你是哪种球员？</h2>
              <p>可直接使用默认档案。自述只在本地分析，不写入存档。</p>
              <div className="rInputs">
                <label>
                  姓名
                  <input
                    maxLength={12}
                    value={b.name}
                    placeholder="Yvan"
                    onChange={(e) => edit({ ...b, name: e.target.value })}
                  />
                </label>
                {choose('position', '常打位置', positions)}
                {choose('style', '打法', styles)}
                {choose('persona', '性格', traits)}
              </div>
              <label>
                球场自述 · 可选
                <textarea
                  maxLength={240}
                  placeholder="例如，喜欢持球突破、组织传球，三分不太稳定。"
                  value={b.text}
                  onChange={(e) => edit({ ...b, text: e.target.value })}
                />
              </label>
              <details>
                <summary>
                  身体条件与外貌 · {b.age} 岁 / {b.height} cm / {b.weight} kg
                </summary>
                <div className="rInputs">
                  {slider('age', '年龄', 18, 35, ' 岁')}
                  {slider('height', '身高', 160, 230, ' cm')}
                  {slider('weight', '体重', 55, 155, ' kg')}
                  {slider('span', '臂展', 150, 250, ' cm')}
                  {choose('hand', '惯用手', ['右手', '左手'])}
                  {choose('skin', '肤色', ['浅棕', '小麦', '褐色', '深棕'])}
                  {choose('hair', '发型', ['短发', '卷发', '寸头'])}
                </div>
              </details>
              <details>
                <summary>运动与技术自评 · 10 项</summary>
                <div className="rInputs">
                  {(Object.keys(questions) as (keyof typeof questions)[]).map((k) =>
                    slider(k, questions[k], 1, 10),
                  )}
                </div>
              </details>
            </section>
            <article className="rSheet">
              <div className="eyebrow">PROSPECT / 01</div>
              <div className="rIdentity">
                <Portrait p={p} color="#c2f658" />
                <div>
                  <h2>{p.name}</h2>
                  <small>
                    {p.pos} · {styles[p.style]} · {traits[p.persona]}
                  </small>
                </div>
                <strong>{p.pos}</strong>
              </div>
              <Radar p={makePlayer(b, report.points)} />
              <button
                className="primary big"
                onClick={() => {
                  adjust(undefined)
                  go(1)
                }}
              >
                生成球探报告 <ArrowRight size={18} />
              </button>
              <p>本地 AI 文本分类 + 游戏规则推演。图表随资料实时更新。</p>
            </article>
          </div>
        ) : page === 1 ? (
          <div className="rGrid">
            <Scouting p={p} />
            <article>
              <h2>球探建议 · {positions[report.recommended]}</h2>
              <p>按技术与体型推荐位置，最终由你决定。核心专项可练到 96。</p>
              {b.text && (
                <p>
                  {report.fallback
                    ? '文本分析不可用，已改用自评数据。'
                    : report.signal.some(Boolean)
                      ? '从自述识别出 ' +
                        report.signal
                          .flatMap((v, i) => (v ? [labels[i] + (v > 0 ? '倾向' : '短板')] : []))
                          .join('、') +
                        '。'
                      : '未识别出明确倾向，按自评数据生成。'}
                </p>
              )}
              <div className="rInputs">
                {choose('position', '位置', positions)}
                {choose('style', '打法', styles)}
                {choose('focus', '核心专项', labels)}
              </div>
              <div className="between">
                <h3>
                  剩余 {left} / {budget} 点
                </h3>
                <button className="plain" onClick={() => adjust(undefined)}>
                  恢复推荐配点
                </button>
              </div>
              <p>先减后加，每项 48～90。用完点数后更新报告。</p>
              {skills.map((k, i) => (
                <div key={k} className="rAdjust">
                  {labels[i]}
                  <input
                    aria-label={labels[i] + '配点'}
                    type="range"
                    min={48}
                    max={90}
                    value={points[i]}
                    onChange={(e) =>
                      adjust(points.map((v, j) => (i === j ? Math.min(v + left, +e.target.value) : v)))
                    }
                  />
                  <strong>{points[i]}</strong>
                </div>
              ))}
              <button className="primary big" disabled={!valid} onClick={() => go(2)}>
                {valid ? '选择经纪人' : '还需分配 ' + left + ' 点'} <ArrowRight size={17} />
              </button>
            </article>
          </div>
        ) : page === 2 ? (
          <>
            <h2>选择你的代理人</h2>
            <p>职业目标影响邀请排序，代理人的人脉决定首批名额。完成球队签约后代理合同正式生效。</p>
            <div className="rInputs">
              {<Choice label="职业目标" items={goals} value={goal} pick={plan} />}
            </div>
            <AgentMarket id={agent} change={change} submit={() => go(3)} label="委托经纪人寻找球队" />
          </>
        ) : (
          <Offers
            league={league}
            fantasy={fantasy}
            start={start}
            ticket={ticket}
            p={p}
            b={b}
            l={newLife(agent, goal, b.focus)}
          />
        )}
      </div>
    </div>
  )
}

export function Story({ c, save }: Manage) {
  const l = c.life!,
    id = l.story,
    t = c.league[c.team],
    p = t.players[c.hero],
    s = c.totals[p.uid]
  return (
    <section className="recruit rStory">
      <div className="rIdentity">
        <Portrait p={p} color={t.color} />
        <div>
          <small>
            {goals[l.goal]} / {agentFor(l).name} 代理 · 体系契合 {clubFit(p, t)}
          </small>
          <h2>{p.name}</h2>
        </div>
        <strong>
          {p.overall}
          <small> OVR</small>
        </strong>
      </div>
      <div className="rStats">
        <div>
          教练信任<b>{c.trust}/25</b>
        </div>
        <div>
          默契<b>{l.sync}</b>
        </div>
        <div>
          声望<b>{l.rep}</b>
        </div>
        <div>
          满意度<b>{l.satisfaction}</b>
        </div>
      </div>
      <p>
        出场预期 {l.promise} 分钟 ·{' '}
        {s ? '实际场均 ' + (s.seconds / 60 / s.games).toFixed(1) + ' 分钟' : '等待首秀'}
        {l.rival ? ' · 竞争者 ' + l.rival : ''}
      </p>
      {id !== undefined ? (
        <div className="rSign" key={id}>
          <h3>
            <Radio size={17} />　{stories[id][0]}
          </h3>
          {[true, false].map((first, i) => (
            <button
              className="secondary"
              disabled={first && id < 2 && c.trained}
              key={i}
              onClick={() => save(respond(c, first))}
            >
              {stories[id][i + 1]}
            </button>
          ))}
        </div>
      ) : (
        l.record[0] && (
          <p role="status" className="lime">
            {l.record[0]}
          </p>
        )
      )}
    </section>
  )
}

export function AgentDesk({ c, save }: Manage) {
  const l = c.life!,
    agent = agentFor(l),
    t = c.league[c.team],
    p = t.players[c.hero]
  const [id, change] = useState(l.agent)
  const [deal, offer] = useState<number>()
  const [long, extend] = useState(false)
  const [negotiating, talk] = useState(false)
  const list = invitations(p, c.league, l, c.seed, c.team).slice(0, inviteLimit(l))
  const terms = list.find((o) => o.club === deal)
  const pay = Math.max(3, (terms?.pay ?? renewal(c)) - Number(long))
  const active = l.term > 0 && !l.locked && !c.rounds.length && !l.years
  return (
    <div className="recruit">
      <div className="rGrid">
        <section>
          <h2>
            {agent.name}　/　{agent.company}
          </h2>
          <p>
            {l.term ? '代理剩余 ' + l.term + ' 季' : '代理已到期，请在下方续约或更换经纪人'} · 佣金{' '}
            {agent.fee}% · 关系 {l.bond} · 合作经验 {l.experience}
            <br />
            年薪 {p.salary} M · {l.years ? '球员合同剩 ' + l.years + ' 季' : '球员合同到期'} · 累计净收入{' '}
            {l.cash.toFixed(2)} M · 粉丝 {l.fans}
          </p>
          <div className="rInputs">
            <Choice
              label="职业目标"
              items={goals}
              value={l.goal}
              pick={(goal) => save({ ...c, life: { ...l, goal } })}
            />
          </div>
        </section>
        <div className="rSheet">
          <div className="eyebrow">AGENT / ADVICE</div>
          {active ? (
            <>
              <h3>自由市场已开启</h3>
              <p>{marketAdvice(list, l, c.league)} 也可以与原队续约。</p>
              <button className="primary" onClick={() => offer(t.id)}>
                原队续约 · {renewal(c)} M 起谈
              </button>
            </>
          ) : (
            <>
              <h3>{l.term ? '合约期内' : '先签下代理人'}</h3>
              <p>
                球员合同到期后，可在新赛季首轮前决定续约或转会。
                {l.satisfaction < 50
                  ? '出场预期未达成，下份合同建议优先争取上场机会。'
                  : routes[l.focus] + '，提升核心专项。'}
              </p>
            </>
          )}
        </div>
      </div>
      {active && (
        <div className="rOffers">
          {list.map((o) => (
            <article className="rSheet" key={o.club}>
              <ClubOffer o={o} t={c.league[o.club]} />
              <button className="secondary" onClick={() => offer(o.club)}>
                转会谈判
              </button>
            </article>
          ))}
        </div>
      )}
      {deal !== undefined && (
        <Modal title={t.id === deal ? '原队续约' : '转会谈判'} close={() => offer(undefined)}>
          <p>
            {c.league[deal].name} · 年薪 {pay} M · 佣金 {agent.fee}%
            {terms
              ? '。转会将与 ' + c.league[deal].players[terms.id].name + ' 交换席位，教练信任与默契重置。'
              : ''}
          </p>
          <div className="actions">
            <button className="secondary" aria-pressed={!long} onClick={() => extend(false)}>
              1 季短约
            </button>
            <button className="secondary" aria-pressed={long} onClick={() => extend(true)}>
              3 季保障
            </button>
          </div>
          <p>长约年薪少 1 M，底薪 3 M。合同到期才能转会。</p>
          <button
            className="primary"
            onClick={() => {
              save(contract(c, deal, long))
              offer(undefined)
            }}
          >
            确认合同
          </button>
        </Modal>
      )}
      <h2>经纪人市场</h2>
      <p>每季可续签或改签一次，提前解约损失 4 声望，换人后合作经验归零。</p>
      <AgentMarket
        current={l}
        id={id}
        change={change}
        submit={() => talk(true)}
        label={id === l.agent ? '续签代理' : '更换经纪人'}
      />
      {negotiating && (
        <Modal title="确认代理合同" close={() => talk(false)}>
          <p>
            签约 {agents[id].name} · {agents[id].term} 季 · 佣金 {agents[id].fee}%。
            {l.term ? '提前解约将扣减 4 声望。' : ''}
          </p>
          <button
            className="primary"
            onClick={() => {
              save(switchAgent(c, id))
              talk(false)
            }}
          >
            确认签约
          </button>
        </Modal>
      )}
      {l.record.length > 0 && (
        <details>
          <summary>近期职业记录</summary>
          {l.record.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </details>
      )}
    </div>
  )
}
