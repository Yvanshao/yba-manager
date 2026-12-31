import { home, seasonNo } from './tour.ts'
import { playbook } from './odds.ts'
import { useState } from 'react'
import type { Life } from './engine.ts'
import { edition, guest, nbaLife, seasonIndex } from './nba.ts'
import { issues } from './seasons.ts'
import './report.css'

export function Bulletin({
  era,
  season = 0,
  full = false,
}: {
  era: number
  season?: number
  full?: boolean
}) {
  const data = issues[era]?.[season]
  if (!data) return null
  return (
    <section className="rbGazette" data-era={era}>
      <div className="rbDateline">
        NBA 局势　/　{data.season} <span>史实回顾</span>
      </div>
      <h3>{data.headline}</h3>
      <div className="rbCoasts">
        <div>
          <b>东部</b>
          {data.east}
        </div>
        <div>
          <b>西部</b>
          {data.west}
        </div>
      </div>
      {full && (
        <>
          <div className="rbShift">
            <b>风向</b>
            {data.shift}
          </div>
          <div className="rbResult">总决赛　{data.result}</div>
          <a href={data.source} target="_blank" rel="noopener noreferrer">
            NBA 官方赛季回顾 ↗
          </a>
        </>
      )}
    </section>
  )
}

export function LeagueBar({ s, open }: { s: Life; open: () => void }) {
  if (s.era === 3) return null
  const data = edition(s)
  const later = !!s.tour && seasonNo(s) >= 5
  return (
    <button className="rbTicker" onClick={open}>
      <span>
        <strong>NBA　{later ? '第' + (seasonNo(s) + 1) + '季' : data.season}</strong>
        {later ? '平行世界线 · 续写历史' : data.headline}
      </span>
      <b>联盟局势 ›</b>
    </button>
  )
}

export function Meetings({ s }: { s: Life }) {
  if (!nbaLife(s)) return null
  const played = s.log.filter((l) => l.finish?.meeting).reverse()
  const next = guest(s)
  return (
    <div className="rbMatches">
      <h3>球星交集　/　虚构剧情</h3>
      {s.turn % 12 <= 3 && !s.arc?.post && !s.ending && !s.tour?.rehab && (
        <div>
          本季揭幕战 · {next.ally ? '队友' : '对手'}　{next.team} · {next.name}
        </div>
      )}
      {played.map((l) => {
        const f = l.finish!,
          m = f.meeting!
        return (
          <div key={l.turn}>
            <b>
              {issues[s.era][Math.floor(l.turn / 12)]?.season ??
                '平行第' + (1 + Math.floor(l.turn / 12)) + '季'}
              　{m.name} · {m.ally ? '队友' : '对手'}
            </b>
            <div>
              {m.team}　{f.score[0] > f.score[1] ? '胜' : '负'} {f.score.join('∶')}（我方在前）
            </div>
            {m.style && (
              <small>
                {m.style === 'dish' ? '分球' : '远投'}演练 ·{' '}
                {f.play !== m.style ? '临场变招' : f.hit ? '关键球命中' : '出手未中'}
              </small>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function EraReport({ s }: { s: Life }) {
  const now = s.tour ? seasonNo(s) : seasonIndex(s)
  const [index, select] = useState(now)
  if (s.era === 3) return null
  const club = home(s)
  const tactics = playbook({ ...s, turn: index * 12 })
  const games = s.log.filter((l) => Math.floor(l.turn / 12) === index && l.finish)
  return (
    <div className="rbChronicle">
      <div className="rbYears">
        {Array.from({ length: Math.max(5, now + 1) }, (_, i) => (
          <button key={i} aria-pressed={i === index} onClick={() => select(i)}>
            {i < 5 ? Number(issues[s.era][i].season.slice(0, 4)) + 1 : '续' + (i - 4)}
            {i === now && <span>本季</span>}
          </button>
        ))}
      </div>
      <Bulletin era={s.era} season={index} full />
      <div className="rbMatches">
        {index < 5 ? (
          <div>
            史实 · 总冠军教练　{tactics.coach}
            <br />
            游戏战术演绎 · {tactics.scheme}
          </div>
        ) : (
          <p>以下为续写赛季，沿用第五季班底。</p>
        )}
        {index === now && club && (
          <p>
            主帅 {club.coach}　/　{club.goal} · {club.scheme}　/　{club.players.join('、')}　
            {club.parallel ? '平行续写' : ''}
          </p>
        )}
        <h3>你的赛季　/　平行人生</h3>
        {!nbaLife(s) && <small>这份旧档仍在原创联盟。下一世可选 NBA 主队并与球星互动。</small>}
        {index === now && !s.ending && (
          <div>
            {s.team}　·　{nbaLife(s) && 'NPC 互动与赛果均为虚构'}
            {!nbaLife(s) && '原创球队'}
          </div>
        )}
        {s.tour?.history[index] && (
          <p>
            {s.tour.history[index].team}　/　常规赛 {s.tour.history[index].wins} 胜 ·{' '}
            {s.tour.history[index].exit}
          </p>
        )}
        {games.map((l) => {
          const f = l.finish!,
            m = f.matchup
          return (
            <div key={l.turn}>
              <b>
                {m?.final ? '总决赛' : l.title.split(' · ')[0]}　
                {f.champion ? '🏆 夺冠' : f.score[0] > f.score[1] ? '胜' : '负'}
              </b>
              <div>
                {m?.team} {f.score.join('∶')} {m?.opponent} {f.overtime ? '加时' : ''}
              </div>
              {f.meeting && (
                <small>
                  {f.meeting.ally ? '并肩' : '交锋'} · {f.meeting.name}
                </small>
              )}
            </div>
          )
        })}
        {games.length === 0 && (
          <div>
            {index > now
              ? '这一季还没开始。上方仅展示真实历史。'
              : '揭幕战结束后，这里会保留你打出的比分。'}
          </div>
        )}
      </div>
    </div>
  )
}
