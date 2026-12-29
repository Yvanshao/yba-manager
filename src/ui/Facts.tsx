import { fact, signatures } from '../game/nba.ts'
import type { Player } from '../game/league.ts'
export function PlayerFacts({ p }: { p: Player }) {
  const original = fact(p),
    s = original?.stats
  return (
    <>
      {p.signature !== undefined && (
        <p className="signature">
          ◆　{signatures[p.signature]}　·　
          {
            [
              '两分命中 +1.3 个百分点',
              '三分命中 +1.3 个百分点',
              '传球后命中 +0.9 个百分点',
              '对位命中 −1.2 个百分点',
              '争抢篮板权重提高',
            ][p.signature]
          }
        </p>
      )}
      {original && (
        <div className="realLine">
          <a href={original.rosterSource} target="_blank" rel="noreferrer">
            {original.name} · {original.season} {original.club} ↗
          </a>
          {s && (
            <>
              <br />
              <a href={original.source} target="_blank" rel="noreferrer">
                {original.statYear} {original.statTeam} 常规赛 ↗
              </a>
            </>
          )}
          <p>
            {s
              ? s.GP + ' 场　' + s.MPG + ' 分钟　' + s.PPG + ' 分　' + s.RPG + ' 板　' + s.APG + ' 助'
              : '未匹配统计，能力按位置估算'}
          </p>
        </div>
      )}
    </>
  )
}
