import { useEffect, useRef, useState } from 'react'
import { Pause, Play, SkipForward, ArrowLeft, RotateCcw } from 'lucide-react'
import { useLeague } from './Common.tsx'
import { Timeout } from './Timeout.tsx'
import type { Career } from '../game/season.ts'
import type { Input, Order, Side } from '../game/match.ts'
import { describe, type Match, type Event } from '../game/match.ts'
import { court } from '../art/court.ts'
import { Emblem } from './Common.tsx'
const period = (q: number) => (q > 4 ? 'OT' + (q - 4) : 'Q' + q)
const clock = (n: number) =>
  [Math.floor(n / 60), n % 60].map((v) => String(v).padStart(2, '0')).join(':')
function Floor({
  input,
  previous,
  reveal,
  event,
  speed,
  advance,
}: {
  input: Input
  previous?: Event
  reveal: () => void
  event: Event
  speed: number
  advance: () => void
}) {
  const teams = useLeague()
  const ref = useRef<HTMLCanvasElement>(null)
  const progress = useRef(0)
  useEffect(() => {
    progress.current = 0
  }, [event.q, event.clock])
  useEffect(() => {
    let last = performance.now(),
      frame = 0
    const draw = (now: number) => {
      progress.current = Math.min(1, progress.current + (Math.max(0, now - last) * speed) / 2200)
      last = now
      court(ref.current!.getContext('2d')!, input, event, progress.current, teams, previous)
      if (progress.current >= 0.82) reveal()
      if (progress.current >= 1) advance()
      else if (speed) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [event, speed, input, previous, teams, advance, reveal])
  return <canvas ref={ref} width={360} height={240} aria-label="回合动画" />
}

type Props = {
  match: Match
  input: Input
  career: Career
  order: (o: Order) => void
  live: boolean
  done: () => void
  close: () => void
}
export function MatchView({ match, input, career, order, live, done, close }: Props) {
  const { clubs } = input,
    teams = useLeague()
  const roster = input.rosters ?? clubs.map((id) => teams[id].players)
  const mySide = clubs.indexOf(career.team)
  const [timeout, setTimeoutOpen] = useState(false)
  const [sound, setSound] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const [interval, intermission] = useState(0)
  useEffect(
    () => () => {
      void audio.current?.close()
    },
    [],
  )
  useEffect(() => {
    if (!interval) return
    const timer = window.setTimeout(() => intermission(0), 1800)
    return () => clearTimeout(timer)
  }, [interval])
  const { events, box, periods, score } = match
  const [index, seek] = useState(live ? 0 : events.length)
  const [speed, setSpeed] = useState(1)
  const [paused, pause] = useState(false)
  const [side, setSide] = useState(0)
  const end = index === events.length
  const victor = score[0] > score[1] ? 0 : 1
  const top = box[victor]
    .map((s, i) => ({ i, value: s.pts + s.reb + s.ast * 1.5 + 2 * (s.stl + s.blk) - s.tov }))
    .sort((a, b) => b.value - a.value)[0].i
  const star = box[victor][top]
  const plays = events.filter(
    (e) =>
      e.call ||
      e.sub ||
      (e.q >= 4 && e.clock <= 90 && e.action === 'score' && Math.abs(e.score[0] - e.score[1]) <= 4),
  )
  const current = events[index]
  const [resolved, resolve] = useState(-1)
  const settled = resolved === index && !interval
  const shown = end ? score : settled ? current.score : (events[index - 1]?.score ?? [0, 0])
  const available =
    career.hero < 0 ||
    !current ||
    events
      .slice(index + 1)
      .some((e) => e.q === current.q && e.side === mySide && e.units[mySide].includes(career.hero))
  const used =
    career.hero >= 0 && input.orders?.some((o) => o.choice && events[o.at - 1]?.q === current?.q)
  function effect() {
    const ctx = audio.current
    if (!ctx || !sound) return
    const wave = ctx.createOscillator(),
      volume = ctx.createGain()
    const now = ctx.currentTime
    wave.frequency.setValueAtTime(current.action === 'score' ? 680 : 155, now)
    wave.frequency.exponentialRampToValueAtTime(60, now + 0.13)
    volume.gain.setValueAtTime(0.09, now)
    volume.gain.exponentialRampToValueAtTime(0.001, now + 0.16)
    wave.connect(volume).connect(ctx.destination)
    wave.start()
    wave.stop(now + 0.17)
  }
  function jump(n: number) {
    resolve(-1)
    if (n < 0 || n >= events.length) {
      seek(events.length)
      done()
    } else {
      if (events[n].q !== current.q) intermission(current.q)
      seek(n)
    }
  }
  return (
    <div className="matchPage">
      <div className="between">
        <h2>{end ? '比赛结果' : live ? '比赛直播' : '历史回放'}</h2>
        {!end && typeof AudioContext !== 'undefined' && (
          <button
            className="plain"
            onClick={() => {
              if (!audio.current) audio.current = new AudioContext()
              void audio.current.resume()
              setSound(!sound)
            }}
          >
            {sound ? '音效开' : '音效关'}
          </button>
        )}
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
        <span>
          {end ? '全场结束' : interval ? '节间休息' : period(current.q) + ' · ' + clock(current.clock)}
        </span>
      </div>
      {end ? (
        <div className="card pad">
          <div className="winner">★　{teams[clubs[score[0] > score[1] ? 0 : 1]].name} 赢下比赛　★</div>
          <p>
            全场最佳　{roster[victor][top].name} · {star.pts} 分 / {star.reb} 篮板 / {star.ast} 助攻
          </p>
          {plays.length > 0 && (
            <details>
              <summary>关键回合与个人选择 · {plays.length}</summary>
              {plays.map((e, i) => (
                <p key={i}>
                  {period(e.q)} {clock(e.clock)} · {e.call ? '★ ' : ''}
                  {e.sub ?? describe(e, clubs, roster)}　{e.score.join(' - ')}
                </p>
              ))}
            </details>
          )}
          {events.find((e) => e.sub)?.sub && <p className="lime">{events.find((e) => e.sub)?.sub}</p>}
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
        </div>
      ) : (
        <div className="live">
          <section className="card">
            <div className="arena">
              <Floor
                input={input}
                previous={events[index - 1]}
                reveal={() => resolve(index)}
                event={current}
                speed={paused || timeout || interval ? 0 : speed}
                advance={() => {
                  effect()
                  jump(index + 1)
                }}
              />
              {interval > 0 && (
                <div className="showtime">
                  <div>★　{teams[clubs[0]].arena}　★</div>
                  <div>
                    {['◆', '◆', '◆', '◆', '◆'].map((_, i) => (
                      <i style={{ animationDelay: i * 0.08 + 's' }} key={i} />
                    ))}
                  </div>
                  Q{interval} · 节间表演
                </div>
              )}
            </div>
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
            {live && mySide >= 0 && index < events.length - 1 && (
              <div className="call">
                <button
                  className="primary"
                  disabled={!!interval || used || !available}
                  onClick={() => setTimeoutOpen(true)}
                >
                  {career.hero >= 0
                    ? used
                      ? '本节已选择'
                      : available
                        ? '关键选择'
                        : '本节暂无机会'
                    : '临场指挥'}
                </button>
                <small>
                  {career.hero >= 0
                    ? current.units[mySide].includes(career.hero)
                      ? '你正在场上'
                      : '候场 · 在场进攻时执行'
                    : '暂停布置战术与换人'}{' '}
                  · 已指挥 {input.orders?.length ?? 0} 次
                </small>
              </div>
            )}
            {timeout && (
              <Timeout
                c={career}
                input={input}
                event={current}
                at={index + 1}
                side={mySide as Side}
                order={order}
                close={() => {
                  setTimeoutOpen(false)
                  pause(false)
                }}
              />
            )}
          </section>
          <section className="card pad feed">
            <h2>文字直播</h2>
            {!interval && !settled && (
              <div className="lime">
                <small>
                  {period(current.q)}　{teams[clubs[current.side]].name}
                </small>
                <div>{roster[current.side][current.shooter].name} 正在组织进攻…</div>
              </div>
            )}
            {!interval && current.sub && <p className="lime">{current.sub}</p>}
            {events
              .slice(Math.max(0, index - 5), index + (settled ? 1 : 0))
              .reverse()
              .map((e, i) => (
                <div key={index - i}>
                  <small style={{ color: teams[clubs[e.side]].color }}>
                    {period(e.q)}　{clock(e.clock)}　{teams[clubs[e.side]].name}　{e.score.join(' - ')}
                  </small>
                  <div>
                    {e.call ? '★ 个人选择 · ' : ''}
                    {settled && !i && e.q >= 4 && e.clock < 120 && Math.abs(e.score[0] - e.score[1]) <= 5
                      ? '关键时刻 · '
                      : ''}
                    {describe(e, clubs, roster)}
                  </div>
                </div>
              ))}
          </section>
        </div>
      )}
    </div>
  )
}
