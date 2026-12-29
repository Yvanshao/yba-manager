import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Pause, Play, SkipForward, ArrowLeft, AudioLines } from 'lucide-react'
import { Emblem, useLeague } from './Common.tsx'
import { Timeout } from './Timeout.tsx'
import { Results, moment, period, clock } from './Results.tsx'
import { finals, type Career } from '../game/season.ts'
import type { Input, Order, Side } from '../game/match.ts'
import { describe, type Match, type Event } from '../game/match.ts'
import { court, density } from '../art/court.ts'
import './arena.css'

function useReducedMotion() {
  const [reduced, set] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => set(media.matches || document.documentElement.dataset.motion === 'off')
    update()
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    })
    media.addEventListener('change', update)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', update)
    }
  }, [])
  return reduced
}
function Floor({
  input,
  previous,
  reveal,
  event,
  speed,
  advance,
  reduced,
}: {
  input: Input
  previous?: Event
  reveal: () => void
  event: Event
  speed: number
  advance: () => void
  reduced: boolean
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
      const prior = progress.current
      progress.current = Math.min(1, prior + (Math.max(0, now - last) * speed) / 2200)
      last = now
      // In low motion mode keep the same clock and reveal time, with only two poses per play.
      if (!reduced || !prior || (prior < 0.82 && progress.current >= 0.82)) {
        court(
          ref.current!.getContext('2d')!,
          input,
          event,
          reduced ? (progress.current >= 0.82 ? 1 : 0.55) : progress.current,
          teams,
          previous,
        )
      }
      if (prior < 0.82 && progress.current >= 0.82) reveal()
      if (prior < 1 && progress.current >= 1) advance()
      else if (speed) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [event, speed, reduced, input, previous, teams, advance, reveal])
  return <canvas ref={ref} width={360 * density} height={240 * density} aria-label="回合动画" />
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
  const reduced = useReducedMotion()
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
  const { events, score } = match
  const [index, seek] = useState(live ? 0 : events.length)
  const [clipNonce, restart] = useState(0)
  const [clip, selectClip] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [paused, pause] = useState(false)
  const [side, setSide] = useState(mySide < 0 ? 0 : mySide)
  const end = index === events.length
  const current = events[index]
  const previous = events[index - 1]
  const [resolved, resolve] = useState(-1)
  const settled = resolved === index && !interval
  const shown = end ? score : settled ? current.score : (previous?.score ?? [0, 0])
  const stamp = end
    ? 'FINAL'
    : interval
      ? '节间休息'
      : clock(
          settled
            ? current.clock
            : previous?.q === current.q
              ? previous.clock
              : current.q > 4
                ? 180
                : 600,
        )
  const available =
    career.hero < 0 ||
    !current ||
    (mySide >= 0 &&
      events
        .slice(index + 1)
        .some(
          (e) => e.q === current.q && e.side === mySide && e.units[mySide].includes(career.hero),
        ))
  const used =
    career.hero >= 0 && input.orders?.some((o) => o.choice && events[o.at - 1]?.q === current?.q)
  const title =
    end &&
    career.rounds.at(-1)?.[0]?.seed === input.seed &&
    finals(career).champion === clubs[score[0] > score[1] ? 0 : 1]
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
  const scroll = useRef(0)
  function replay(n?: number) {
    scroll.current = window.scrollY
    pause(false)
    selectClip(n !== undefined)
    seek(n ?? 0)
    window.scrollTo(0, 0)
  }
  function jump(n: number) {
    resolve(-1)
    intermission(0)
    if (n < 0 || n >= events.length) {
      seek(events.length)
      if (live) done()
      else if (clip) requestAnimationFrame(() => window.scrollTo(0, scroll.current))
      else window.scrollTo(0, 0)
      selectClip(false)
    } else {
      if (events[n].q !== current.q && !reduced) intermission(current.q)
      seek(n)
    }
  }
  const count = index + Number(settled)
  const lastPlay = events[count - 1]
  return (
    <div className="matchPage broadcast">
      <div className="between telecast">
        <h2>{end ? '比赛结果' : live ? '比赛直播' : clip ? '单回合回放' : '历史回放'}</h2>
        <span>
          {teams[clubs[0]].arena}　/　S{career.season.toString().padStart(2, '0')}
        </span>
        {!end && typeof AudioContext !== 'undefined' && (
          <button
            className="plain"
            aria-pressed={sound}
            onClick={() => {
              if (!audio.current) audio.current = new AudioContext()
              void audio.current.resume()
              setSound(!sound)
            }}
          >
            <AudioLines size={16} />
            {sound ? '音效开' : '音效关'}
          </button>
        )}
        {end ? (
          <button className="secondary" onClick={close}>
            <ArrowLeft size={16} />
            {career.hero >= 0 ? '返回生涯中心' : '返回经理中心'}
          </button>
        ) : (
          <button className="secondary" onClick={() => jump(-1)}>
            <SkipForward size={16} />
            {clip ? '返回战报' : '跳至终场'}
          </button>
        )}
      </div>
      <div className="scoreStrip">
        {clubs.map((id, i) => (
          <div key={id} style={{ '--club': teams[id].color } as CSSProperties}>
            <Emblem id={id} size={52} />
            <div>
              <small>
                {i ? '客场' : '主场'}　{teams[id].code}
              </small>
              <h2>{teams[id].name}</h2>
            </div>
            <b
              key={shown[i]}
              className={
                (shown[i] > shown[1 - i] ? 'lime ' : '') + (!end && shown[i] ? 'scorePop' : '')
              }
            >
              {shown[i]}
            </b>
          </div>
        ))}
        <span>
          <small>{end ? '全场结束' : interval ? '暂停' : period(current.q)}</small>
          {stamp}
        </span>
      </div>
      {end ? (
        <Results
          match={match}
          clubs={clubs}
          roster={roster}
          mySide={mySide}
          hero={career.hero}
          title={title}
          replay={replay}
          side={side}
          setSide={setSide}
        />
      ) : (
        <div className="live">
          <section className="courtPanel">
            <div className="arena">
              <Floor
                key={clipNonce}
                input={input}
                previous={previous}
                reveal={() => resolve(index)}
                event={current}
                reduced={reduced}
                speed={paused || timeout || interval ? 0 : clip ? 1 : speed}
                advance={() => {
                  effect()
                  if (clip) pause(true)
                  else jump(index + 1)
                }}
              />
              {interval > 0 && (
                <button className="showtime" onClick={() => intermission(0)}>
                  <div>★　{teams[clubs[0]].arena}　★</div>
                  <div>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <i key={i} style={{ animationDelay: i * 0.08 + 's' }} />
                    ))}
                  </div>
                  {period(interval)} · 节间表演　 /　跳过
                </button>
              )}
            </div>
            <div className="ticker">
              <b key={count}>{lastPlay ? moment(lastPlay) : '开球'}</b>
              <span>
                {lastPlay
                  ? describe(lastPlay, clubs, roster)
                  : teams[clubs[current.side]].name + ' 率先进攻'}
              </span>
            </div>
            <div className="controls">
              {clip && settled && paused ? (
                <button
                  className="secondary"
                  onClick={() => {
                    resolve(-1)
                    restart((n) => n + 1)
                    pause(false)
                  }}
                >
                  重看此球
                </button>
              ) : (
                <button className="secondary" onClick={() => pause(!paused)}>
                  {paused ? <Play size={16} /> : <Pause size={16} />}
                  {paused ? '继续' : '暂停'}
                </button>
              )}
              {clip ? (
                <button
                  className="secondary"
                  onClick={() => {
                    selectClip(false)
                    if (settled && paused) jump(index + 1)
                    pause(false)
                  }}
                >
                  从这里继续回放
                </button>
              ) : (
                <>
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
                    disabled={!!interval}
                    onClick={() => jump(events.findIndex((e) => e.q > current.q))}
                  >
                    跳节
                  </button>
                </>
              )}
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
          <section className="liveWire">
            <div className="between">
              <h2>文字直播</h2>
              <small>第 {index + 1} 回合</small>
            </div>
            {!interval && !settled && (
              <div className="onBall">
                <small>
                  {period(current.q)}　{teams[clubs[current.side]].name} 进攻
                </small>
                <div>
                  #{roster[current.side][current.shooter].number}{' '}
                  {roster[current.side][current.shooter].name} 寻找机会…
                </div>
              </div>
            )}
            {!interval && current.sub && <p className="lime">{current.sub}</p>}
            {events
              .slice(Math.max(0, count - 5), count)
              .reverse()
              .map((e, i) => (
                <div key={count - 1 - i} className="logRow">
                  <small style={{ color: teams[clubs[e.side]].color }}>
                    {period(e.q)}　{clock(e.clock)}　
                    {teams[clubs[e.side]].code ?? teams[clubs[e.side]].name}
                    <b>{e.score.join(' – ')}</b>
                  </small>
                  <div>
                    {e.call ? '★ 个人选择 · ' : ''}
                    {e.q >= 4 && e.clock < 120 && Math.abs(e.score[0] - e.score[1]) <= 5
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
