import { useState } from 'react'
import {
  ArrowLeftRight,
  Dumbbell,
  GraduationCap,
  CalendarDays,
  ChevronRight,
  FastForward,
  House,
  Play,
  SlidersHorizontal,
  Trophy,
  UsersRound,
} from 'lucide-react'
import { defenses, offenses, positions, swap, tempos, type Plan } from '../game/league.ts'
import {
  finals,
  schedule,
  seasonLength,
  nextSeason,
  nextPairs,
  stage,
  standings,
  type Career,
  type Result,
} from '../game/season.ts'
import { Emblem, TeamName, Scene, useLeague } from './Common.tsx'

import { Staff, Development, Situation, Archive, Profile } from './Club.tsx'
import { Modal } from './Common.tsx'
import { rating } from '../game/people.ts'
function Roster({ c, update }: { c: Career; update: (p: Plan) => void }) {
  const teams = useLeague()
  const [pick, setPick] = useState(-1)
  const [team, setTeam] = useState(c.team)
  const own = team === c.team && c.hero < 0
  const order = team === c.team ? c.plan.lineup : teams[team].plan.lineup
  return (
    <div className="card pad">
      <div className="between">
        <h2>阵容轮换</h2>
        <select
          aria-label="查看球队"
          value={team}
          onChange={(e) => {
            setTeam(+e.target.value)
            setPick(-1)
          }}
        >
          {teams.map((t) => (
            <option value={t.id} key={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <p>
        {!own
          ? '阵容只读 · 轮换由教练决定'
          : pick === -1
            ? '先选一名球员，再选另一名交换位置。错位进攻会影响命中率。'
            : '已选中 ' + teams[team].players[order[pick]].name + '，请选择交换对象或再次点击取消。'}
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                '轮换',
                '球员',
                '位置',
                '年龄',
                '实战',
                '内线',
                '三分',
                '传球',
                '防守',
                '篮板',
                '球探潜力',
              ].map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {order.map((index, i) => {
              const p = teams[team].players[index]
              function choose() {
                if (!own) return
                if (pick === -1) setPick(i)
                else {
                  if (pick !== i) update(swap(c.plan, i, pick))
                  setPick(-1)
                }
              }
              return (
                <tr
                  key={i}
                  onClick={choose}
                  className={
                    (pick === i ? 'highlight ' : '') +
                    (own ? 'selectable ' : '') +
                    (i === 5 ? 'break' : '')
                  }
                >
                  <td>
                    {i < 5 ? '先发' : '替补'} {positions[i % 5]}
                  </td>
                  <td>
                    {own ? (
                      <button className="plain" aria-pressed={pick === i}>
                        {p.name}
                        <ArrowLeftRight size={14} />
                      </button>
                    ) : (
                      p.name
                    )}
                  </td>
                  <td>{p.pos}</td>
                  <td>{p.age}</td>
                  <td className="lime">{rating(p, team === c.team ? c.plan : teams[team].plan, i)}</td>
                  <td>{p.inside}</td>
                  <td>{p.three}</td>
                  <td>{p.pass}</td>
                  <td>{p.def}</td>
                  <td>{p.reb}</td>
                  <td>{p.potential}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {team === c.team && <Situation c={c} />}
      <p>先发优先出场，替补按对应位置自动轮换。潜力为球探估计，S 为最高档。</p>
    </div>
  )
}
function Tactics({ plan, update }: { plan: Plan; update: (p: Plan) => void }) {
  const options = [
    [
      'offense',
      '进攻选择',
      offenses,
      ['平衡内外线出手', '更多三分，分差波动大', '冲击篮下，依赖内线手感'],
    ],
    [
      'defense',
      '防守策略',
      defenses,
      ['均衡限制持球人', '压低对方三分，内线留空', '封锁篮下，外围留空'],
    ],
    ['tempo', '比赛节奏', tempos, ['减少回合与失误', '保持常规回合速度', '增加回合，失误风险更高']],
  ] as const
  return (
    <div className="card pad tactics">
      {options.map(([key, label, values, hints]) => (
        <section key={key}>
          <h2>{label}</h2>
          <div>
            {values.map((name, i) => (
              <button
                key={name}
                aria-pressed={plan[key] === i}
                onClick={() => update({ ...plan, [key]: i })}
              >
                <b>{name}</b>
                <span>{hints[i]}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      <p>调整即时生效，下一场比赛将按此方案执行。</p>
    </div>
  )
}
function Table({ c, short = false }: { c: Career; short?: boolean }) {
  return (
    <div className="card pad">
      <h2>常规赛积分榜</h2>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>排名</th>
              <th>球队</th>
              <th>胜</th>
              <th>负</th>
              <th>胜率</th>
              <th>净胜</th>
              {!short && (
                <>
                  <th>总得分</th>
                  <th>总失分</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {standings(c).map(({ id, w, l, diff, pf }, i) => (
              <tr key={id} className={(id === c.team ? 'highlight ' : '') + (i === 4 ? 'break' : '')}>
                <td>{i + 1}</td>
                <td>
                  <TeamName id={id} />
                </td>
                <td>{w}</td>
                <td>{l}</td>
                <td>{w + l ? ((w * 100) / (w + l)).toFixed(1) + '%' : '—'}</td>
                <td>
                  {diff > 0 ? '+' : ''}
                  {diff}
                </td>
                {!short && (
                  <>
                    <td>{pf}</td>
                    <td>{pf - diff}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>前四名晋级 · 同胜场依次比较净胜分、总得分、联盟初始顺序。</p>
    </div>
  )
}
function Calendar({ c, review }: { c: Career; review: (r: Result) => void }) {
  const regular = seasonLength(c),
    fixtures = schedule(c.league.length)
  const [own, setOwn] = useState(false)
  const upcoming = nextPairs(c)
  const next = c.rounds.length
  const length = Math.max(regular, next + Number(!!upcoming.length))
  return (
    <>
      <div className="between">
        <h2>赛程赛果</h2>
        <button className="secondary" aria-pressed={own} onClick={() => setOwn(!own)}>
          {own ? '查看全部' : '只看本队'}
        </button>
      </div>
      <p>主队在左。点击已结束的比赛可查看统计与回放。</p>
      <div className="calendar">
        {Array.from({ length }, (_, i) => {
          const pairs = c.rounds[i]?.map((g) => g.clubs) ?? fixtures[i] ?? upcoming
          if (own && !pairs.some((p) => p.includes(c.team))) return null
          return (
            <section key={i} className="card pad">
              <div className="between">
                <h3>{stage(i, regular)}</h3>
                {i === next && <span className="lime">下一轮</span>}
              </div>
              {pairs.map(([a, b], j) => {
                if (own && a !== c.team && b !== c.team) return null
                const g = c.rounds[i]?.[j]
                const row = (
                  <>
                    <TeamName id={a} />
                    <b>{g ? g.score.join(' : ') : 'VS'}</b>
                    <TeamName id={b} />
                    {g && <ChevronRight size={15} />}
                  </>
                )
                return g ? (
                  <button key={a} className="gameRow" onClick={() => review(g)}>
                    {row}
                  </button>
                ) : (
                  <div key={a} className="gameRow">
                    {row}
                  </div>
                )
              })}
            </section>
          )
        })}
      </div>
    </>
  )
}

type Props = {
  c: Career
  update: (plan: Plan) => void
  play: (watch: boolean) => void
  review: (r: Result) => void
  save: (c: Career) => void
}
export function Office({ c, update, play, review, save }: Props) {
  const [profile, open] = useState<number | null>(null)
  const teams = c.league,
    regular = seasonLength(c),
    personal = c.hero >= 0
  const sections = [
    personal ? '生涯中心' : '经理中心',
    '球队阵容',
    '战术设置',
    '赛程赛果',
    '积分榜',
    personal ? '个人训练' : '培养签约',
    '教练组',
  ]
  const title = 'S' + String(c.season).padStart(2, '0')
  const [tab, setTab] = useState(0)
  const t = teams[c.team],
    r = c.rounds.length
  const pairs = nextPairs(c),
    mine = pairs.find((p) => p.includes(c.team)),
    pair = mine ?? pairs[0]
  const { champion, wins } = finals(c)
  const record = standings(c).find((row) => row.id === c.team)!
  const last = c.rounds.at(-1)
  return (
    <>
      <div className="between officeTitle">
        <div className="row">
          <Emblem id={c.team} size={52} />
          <div>
            <h1>{t.name}</h1>
            <p>
              {c.manager} ·{' '}
              {personal ? (c.plan.lineup.indexOf(c.hero) < 5 ? '先发球员' : '替补球员') : '球队经理'}
            </p>
          </div>
        </div>
        <div className="season">
          {title} <span>/</span> {pair ? stage(r, regular) : '赛季结束'}
        </div>
      </div>
      <nav>
        {sections.map((name, i) => {
          if (personal && (i === 2 || i === 6)) return null
          const Icon = [
            House,
            UsersRound,
            SlidersHorizontal,
            CalendarDays,
            Trophy,
            Dumbbell,
            GraduationCap,
          ][i]
          return (
            <button key={name} aria-pressed={i === tab} onClick={() => setTab(i)}>
              <Icon size={17} />
              {name}
            </button>
          )
        })}
      </nav>
      {tab === 5 ? (
        <Development c={c} save={save} />
      ) : tab === 6 ? (
        <Staff c={c} save={save} />
      ) : tab === 1 ? (
        <Roster c={c} update={update} />
      ) : tab === 2 ? (
        <Tactics plan={c.plan} update={update} />
      ) : tab === 3 ? (
        <Calendar c={c} review={review} />
      ) : tab === 4 ? (
        <Table c={c} />
      ) : (
        <div className="office">
          <section>
            {pair ? (
              <div className="card matchup">
                <Scene id={pair[0]} />
                <div className="matchInfo">
                  <div className="eyebrow">
                    {mine ? '下一场比赛' : r < regular ? '本轮轮空 · 观战联盟' : '本队已出局 · 观战联盟'}{' '}
                    / {teams[pair[0]].arena}
                  </div>
                  <div className="versus">
                    {pair.map((id, i) => (
                      <div key={id}>
                        <Emblem id={id} size={70} />
                        <h2>{teams[id].name}</h2>
                        <small>
                          {i === 0 ? '主场' : '客场'} · {teams[id].style}
                        </small>
                      </div>
                    ))}
                    <b>{r > regular ? wins[pair[0]] + ' - ' + wins[pair[1]] : 'VS'}</b>
                  </div>
                  <div className="pregame">
                    {pair.map((id) => {
                      const club = teams[id],
                        plan = id === c.team ? c.plan : club.plan
                      const star = plan.lineup
                        .slice(0, 5)
                        .map((i) => club.players[i])
                        .sort((a, b) => b.overall - a.overall)[0]
                      return (
                        <span key={id}>
                          {star.name} · {star.overall} OVR
                        </span>
                      )
                    })}
                  </div>
                  <div className="actions">
                    <button className="primary" onClick={() => play(true)}>
                      <Play size={17} fill="currentColor" />
                      {mine ? '进入比赛' : '观看比赛'}
                    </button>
                    <button className="secondary" onClick={() => play(false)}>
                      <FastForward size={17} />
                      快速模拟本轮
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card pad trophy">
                <Trophy color="#ffd362" />
                <p>YBA · {title} 总冠军</p>
                <Emblem id={champion} size={80} />
                <h1>{teams[champion].name}</h1>
                <p>
                  {champion === c.team
                    ? '恭喜夺冠！'
                    : '本队常规赛 ' + record.w + ' 胜 ' + record.l + ' 负'}{' '}
                  · 总决赛 2 : {wins.find((n, i) => n > 0 && i !== champion) ?? 0}
                </p>
                <p>进入下一季后保留战绩与荣誉，本季逐场回放将归档清空。</p>
                <button className="primary" onClick={() => save(nextSeason(c))}>
                  进入下一赛季
                </button>
              </div>
            )}
            {champion >= 0 && <Archive c={c} />}
            {personal ? (
              <div className="card pad">
                <Profile c={c} id={c.hero} save={save} />
              </div>
            ) : (
              <div className="card pad summary">
                <div className="between">
                  <h2>本队方案</h2>
                  <button className="plain" onClick={() => setTab(2)}>
                    战术设置 <ChevronRight size={15} />
                  </button>
                </div>
                <p>
                  {offenses[c.plan.offense]}　/　{defenses[c.plan.defense]}　/　{tempos[c.plan.tempo]}
                </p>
                <button className="plain starters" onClick={() => setTab(1)}>
                  {c.plan.lineup.slice(0, 5).map((id, i) => (
                    <span key={i}>
                      <small>{positions[i]}</small>
                      {t.players[id].name}
                    </span>
                  ))}
                </button>
                <Situation c={c} />
                <button className="plain lime" onClick={() => open(c.plan.lineup[0])}>
                  查看球员档案
                </button>
                {profile !== null && (
                  <Modal title="球员档案" close={() => open(null)}>
                    <select
                      value={profile}
                      aria-label="球员档案"
                      onChange={(e) => open(+e.target.value)}
                    >
                      {t.players.map((p, i) => (
                        <option value={i} key={i}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <Profile id={profile} c={c} save={save} />
                  </Modal>
                )}
              </div>
            )}
            {last && (
              <div className="card pad">
                <h2>上轮赛果</h2>
                {last.map((g) => (
                  <button className="gameRow" key={g.seed} onClick={() => review(g)}>
                    <TeamName id={g.clubs[0]} />
                    <b>{g.score.join(' : ')}</b>
                    <TeamName id={g.clubs[1]} />
                    <ChevronRight size={14} />
                  </button>
                ))}
              </div>
            )}
          </section>
          <section>
            {c.news.length > 0 && (
              <div className="card pad">
                <h2>球队动态</h2>
                {c.news.slice(0, 3).map((n, i) => (
                  <p key={i}>{n}</p>
                ))}
              </div>
            )}
            <Table c={c} short />
          </section>
        </div>
      )}
    </>
  )
}
