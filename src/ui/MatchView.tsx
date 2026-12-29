import { useEffect, useRef, useState } from 'react'
import { Pause, Play, SkipForward, ArrowLeft, RotateCcw } from 'lucide-react'
import { teams } from '../game/league.ts'
import { describe, type Match, type Event, type Pair } from '../game/match.ts'
import { court } from '../art/court.ts'
import { Emblem } from './Common.tsx'
const period = (q: number) => (q > 4 ? 'OT' + (q - 4) : 'Q' + q)
const clock = (n: number) =>
  [Math.floor(n / 60), n % 60].map((v) => String(v).padStart(2, '0')).join(':')
function Floor({
  clubs,
  event,
  speed,
  advance,
}: {
  clubs: Pair
  event: Event
  speed: number
  advance: () => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const progress = useRef(0)
  useEffect(() => {
    progress.current = 0
  }, [event])
  useEffect(() => {
    let last = performance.now(),
      frame = 0
    const draw = (now: number) => {
      progress.current = Math.min(1, progress.current + ((now - last) * speed) / 1600)
      last = now
      court(ref.current!.getContext('2d')!, clubs, event, progress.current)
      if (progress.current >= 1) advance()
      else if (speed) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [event, speed, clubs, advance])
  return <canvas ref={ref} width={360} height={206} aria-label="回合动画" />
}

type Props = { match: Match; clubs: Pair; live: boolean; done: () => void; close: () => void }
export function MatchView({ match, clubs, live, done, close }: Props) {
  const { events, box, periods, score } = match
  const [index, seek] = useState(live ? 0 : events.length)
  const [speed, setSpeed] = useState(1)
  const [paused, pause] = useState(false)
  const [side, setSide] = useState(0)
  const end = index === events.length
  const current = events[index]
  const shown = end ? score : current.score
  function jump(n: number) {
    if (n < 0 || n >= events.length) {
      seek(events.length)
      done()
    } else seek(n)
  }
  return (
    <div className="matchPage">
      <div className="between">
        <h2>{end ? '比赛结果' : '比赛直播'}</h2>
        {end ? (
          <button className="secondary" onClick={close}>
            <ArrowLeft size={16} />
            返回经理中心
          </button>
        ) : (
          <button className="secondary" onClick={() => jump(-1)}>
            <SkipForward size={16} />
            跳至终场
          </button>
        )}
      </div>
      <div className="card scoreboard">
        {clubs.map((id, i) => (
          <div key={id}>
            <Emblem id={id} size={54} />
            <h2>{teams[id].name}</h2>
            <b className={shown[i] > shown[1 - i] ? 'lime' : ''}>{shown[i]}</b>
          </div>
        ))}
        <span>{end ? '全场结束' : period(current.q) + ' · ' + clock(current.clock)}</span>
      </div>
      {end ? (
        <div className="card pad">
          <div className="between">
            <h2>球员统计</h2>
            <button
              className="secondary"
              onClick={() => {
                pause(false)
                seek(0)
              }}
            >
              <RotateCcw size={16} />
              回放比赛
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
                    <td>{teams[id].name}</td>
                    {periods.map((v, j) => (
                      <td key={j}>{v[i]}</td>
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
                  <tr key={i}>
                    <td>{teams[clubs[side]].players[i].name}</td>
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
        </div>
      ) : (
        <div className="live">
          <section className="card">
            <Floor
              clubs={clubs}
              event={current}
              speed={paused ? 0 : speed}
              advance={() => jump(index + 1)}
            />
            <div className="controls">
              <button className="secondary" onClick={() => pause(!paused)}>
                {paused ? <Play size={16} /> : <Pause size={16} />}
                {paused ? '继续' : '暂停'}
              </button>
              {[1, 3, 8].map((s) => (
                <button
                  className="secondary"
                  aria-pressed={s === speed}
                  key={s}
                  onClick={() => setSpeed(s)}
                >
                  {s}×
                </button>
              ))}
              <button
                className="secondary"
                onClick={() => jump(events.findIndex((e) => e.q > current.q))}
              >
                跳节
              </button>
            </div>
          </section>
          <section className="card pad feed">
            <h2>文字直播</h2>
            {events
              .slice(Math.max(0, index - 5), index + 1)
              .reverse()
              .map((e, i) => (
                <div key={index - i}>
                  <small style={{ color: teams[clubs[e.side]].color }}>
                    {period(e.q)}　{clock(e.clock)}　{teams[clubs[e.side]].name}　{e.score.join(' - ')}
                  </small>
                  <div>{describe(e, clubs)}</div>
                </div>
              ))}
          </section>
        </div>
      )}
    </div>
  )
}
