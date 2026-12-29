import { useState, type CSSProperties } from 'react'
import { Play, RotateCcw, Trophy } from 'lucide-react'
import { describe, type Event, type Match, type Pair } from '../game/match.ts'
import type { Player } from '../game/league.ts'
import { useLeague } from './Common.tsx'

export const period = (q: number) => (q > 4 ? 'OT' + (q - 4) : 'Q' + q)
export const clock = (n: number) =>
  [Math.floor(n / 60), n % 60].map((v) => String(v).padStart(2, '0')).join(':')
const margin = (e: Event) => e.score[0] - e.score[1]
export function moment(e: Event) {
  if (e.action !== 'score')
    return e.action === 'block'
      ? '封盖'
      : e.action === 'steal'
        ? '抢断'
        : e.retained
          ? '前场篮板'
          : '防守篮板'
  const lead = e.score[e.side] - e.score[1 - e.side]
  if (e.q >= 4 && e.clock <= 90) {
    if (lead === 0) return e.clock === 0 ? '压哨追平' : '追平'
    if (lead > 0 && lead <= e.value)
      return e.clock === 0 ? '压哨绝杀' : lead < e.value ? '反超' : '打破平局'
  }
  return e.finish === '扣篮' ? '扣篮' : e.value === 3 ? '命中三分' : '上篮'
}
function highlights(events: Event[]) {
  const selected = new Set<number>()
  // Keep all user decisions, emergency appearances and close finishes.
  events.forEach((e, i) => {
    if (e.call || e.sub || (e.q >= 4 && e.clock <= 90 && Math.abs(margin(e)) <= 4)) selected.add(i)
  })
  // Even in a blowout, surface each team's most consequential run.
  for (const side of [0, 1]) {
    const best = events.reduce(
      (prior, e, i) => {
        if (e.side !== side || e.action !== 'score') return prior
        const swing = (margin(e) - (events[i - 5] ? margin(events[i - 5]) : 0)) * (side ? -1 : 1)
        return swing >= prior.swing ? { i, swing } : prior
      },
      { i: -1, swing: -Infinity },
    )
    if (best.i >= 0) selected.add(best.i)
  }
  return [...selected].sort((a, b) => b - a)
}

function Momentum({
  events,
  clubs,
  replay,
}: {
  events: Event[]
  clubs: Pair
  replay: (i: number) => void
}) {
  const teams = useLeague()
  const [i, set] = useState(events.length - 1)
  const cursor = events[i]
  const spread = [0, ...events.map(margin)]
  const maximum = Math.max(...spread)
  const minimum = Math.min(...spread)
  const scale = 38 / Math.max(1, maximum, -minimum)
  const x = (n: number) => (n * 400) / events.length
  const y = (n: number) => 44 - spread[n] * scale
  const quarters = events.flatMap((e, index) => (e.clock === 0 ? [index + 1] : []))
  return (
    <section className="swing">
      <div className="between">
        <h3>分差走势</h3>
        <small>滑动选回合</small>
      </div>
      <div className="between">
        {clubs.map((id, s) => (
          <small key={id} style={{ color: teams[id].color }}>
            {teams[id].code ?? teams[id].name}　最大领先 {s ? -minimum : maximum}
          </small>
        ))}
      </div>
      <div className="swingTrack">
        <svg viewBox="0 0 400 88" preserveAspectRatio="none" aria-hidden="true">
          {quarters.map((q) => (
            <path key={q} d={'M' + x(q) + ' 0v88'} stroke="#3c4855" strokeDasharray="3 3" />
          ))}
          <path d="M0 44H400" stroke="#74818a" />
          {clubs.map((id, s) => (
            <polygon
              key={id}
              fill={teams[id].color}
              opacity={0.83}
              points={
                spread.map((d, n) => [x(n), d * (s ? -1 : 1) > 0 ? y(n) : 44].join(',')).join(' ') +
                ' 400,44 0,44'
              }
            />
          ))}
          <path d={'M' + x(i + 1) + ' 0v88'} stroke="white" strokeWidth="2" />
          <circle fill="white" cx={x(i + 1)} cy={y(i + 1)} r="4" />
        </svg>
        <input
          type="range"
          min={0}
          max={events.length - 1}
          value={i}
          aria-label="分差走势选择回合"
          aria-valuetext={period(cursor.q) + ' ' + clock(cursor.clock) + ' ' + cursor.score.join(' 比 ')}
          onChange={(e) => set(+e.target.value)}
        />
      </div>
      <button className="seekPlay" onClick={() => replay(i)}>
        <Play size={16} />
        {period(cursor.q)} {clock(cursor.clock)}　{cursor.score.join(' – ')}
        <span>回看此回合</span>
      </button>
    </section>
  )
}
type ResultProps = {
  match: Match
  clubs: Pair
  roster: Player[][]
  mySide: number
  hero: number
  title: boolean
  replay: (i?: number) => void
  side: number
  setSide: (s: number) => void
}
export function Results({
  match,
  clubs,
  roster,
  mySide,
  hero,
  title,
  replay,
  side,
  setSide,
}: ResultProps) {
  const teams = useLeague()
  const { events, box, score, periods } = match
  const victor = score[0] > score[1] ? 0 : 1
  const winner = teams[clubs[victor]]
  const top = box[victor]
    .map((s, i) => ({ i, value: s.pts + s.reb + s.ast * 1.5 + 2 * (s.stl + s.blk) - s.tov }))
    .sort((a, b) => b.value - a.value)[0].i
  const star = box[victor][top],
    player = roster[victor][top]
  const plays = highlights(events)
  const sub = events.find((e) => e.sub)?.sub
  const playerLine = mySide >= 0 && hero >= 0 ? box[mySide][hero] : undefined
  return (
    <>
      <div className="gameDigest">
        <section
          className={'victoryBanner' + (title ? ' crowned' : '')}
          style={{ '--club': winner.color } as CSSProperties}
        >
          <span className="starNumber" aria-hidden="true">
            {String(player.number).padStart(2, '0')}
          </span>
          <div className="starLabel">
            {title && <Trophy size={19} />}{' '}
            {title ? '总冠军' : mySide === -1 ? '全场结束' : victor === mySide ? '本队获胜' : '本队落败'}
            　/　{winner.name} {title ? '夺冠' : '取胜'}
          </div>
          <small>全场最佳　/　PLAYER OF THE GAME</small>
          <h2>{player.name}</h2>
          <div className="starLine">
            {[star.pts, star.reb, star.ast].map((n, i) => (
              <div key={i}>
                <strong>{n}</strong>
                {['得分', '篮板', '助攻'][i]}
              </div>
            ))}
          </div>
          {playerLine && (
            <p>
              你的表现　{clock(playerLine.seconds)} · {playerLine.pts} 分 / {playerLine.reb} 篮板 /{' '}
              {playerLine.ast} 助攻
            </p>
          )}
        </section>
        <Momentum events={events} clubs={clubs} replay={replay} />
      </div>
      {sub && <p className="lime">{sub}</p>}
      <div className="reportGrid">
        <section className="statLedger">
          <div className="between">
            <h2>球员统计</h2>
            <button className="secondary" onClick={() => replay()}>
              <RotateCcw size={16} /> 回放比赛
            </button>
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>分节比分</th>
                  {periods.map((_, i) => (
                    <th key={i}>{period(i + 1)}</th>
                  ))}
                  <th>总分</th>
                </tr>
              </thead>
              <tbody>
                {clubs.map((id, i) => (
                  <tr key={id}>
                    <td style={{ color: teams[id].color }}>{teams[id].code ?? teams[id].name}</td>
                    {periods.map((v, j) => (
                      <td key={j} className={v[i] > v[1 - i] ? 'lime' : ''}>
                        {v[i]}
                      </td>
                    ))}
                    <td>{score[i]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="actions">
            {clubs.map((id, i) => (
              <button
                className="secondary"
                key={id}
                aria-pressed={side === i}
                onClick={() => setSide(i)}
              >
                {teams[id].name}
              </button>
            ))}
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {['球员', '时间', '得分', '篮板', '助攻', '抢断', '盖帽', '失误', '投篮', '三分'].map(
                    (x) => (
                      <th key={x}>{x}</th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {box[side].map((s, i) => (
                  <tr key={i} className={mySide === side && i === hero ? 'highlight' : ''}>
                    <td>{roster[side][i].name}</td>
                    <td>{clock(s.seconds)}</td>
                    <td className="lime">{s.pts}</td>
                    <td>{s.reb}</td>
                    <td>{s.ast}</td>
                    <td>{s.stl}</td>
                    <td>{s.blk}</td>
                    <td>{s.tov}</td>
                    <td>
                      {s.fg}/{s.fga}
                    </td>
                    <td>
                      {s.tpm}/{s.tpa}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="cuts">
          <h2>关键回合与个人选择 · {plays.length}</h2>
          {plays.map((i) => {
            const e = events[i]
            return (
              <button key={i} className="highlightPlay" onClick={() => replay(i)}>
                <small>
                  <Play size={13} /> {period(e.q)} {clock(e.clock)}　{e.score.join(' – ')}
                  <b>{e.call ? '个人选择' : e.sub ? '紧急换人' : moment(e)}</b>
                </small>
                {e.sub ?? describe(e, clubs, roster)}
              </button>
            )
          })}
        </section>
      </div>
    </>
  )
}
