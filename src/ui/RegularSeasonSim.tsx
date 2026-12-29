import { useEffect, useState } from 'react'
import {
  advanceRegular,
  nextPairs,
  seasonLength,
  standings,
  usesConferences,
  type Career,
} from '../game/season.ts'
import { Modal, TeamName } from './Common.tsx'

type Props = {
  c: Career
  save: (career: Career) => void
  close: () => void
  table: () => void
}

export function RegularSeasonSim({ c, save, close, table }: Props) {
  const [phase, setPhase] = useState<'confirm' | 'running' | 'done' | 'failed'>('confirm')
  const [preview, show] = useState(c)
  const length = seasonLength(c)
  const done = phase === 'done'
  const running = phase === 'running'
  const team = c.league[c.team]
  const region = usesConferences(c) ? team.conference : undefined
  const ranking = standings(preview).filter(
    (row) => !region || c.league[row.id].conference === region,
  )
  const rank = ranking.findIndex((row) => row.id === c.team)
  const { w, l, diff } = ranking[rank]
  const pair = done && nextPairs(preview).find((p) => p.includes(c.team))
  const opponent = pair ? pair[pair[0] === c.team ? 1 : 0] : undefined

  // Keep intermediate rounds outside the live save. Unmounting cancels the next batch.
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => {
      try {
        const next = advanceRegular(preview, 2)
        show(next)
        if (next.rounds.length === length) {
          save(next)
          setPhase('done')
        }
      } catch {
        show(c)
        setPhase('failed')
      }
    }, 0)
    return () => window.clearTimeout(timer)
  }, [running, preview, length, save, c])

  return (
    <Modal title={done ? '常规赛战报' : '模拟至常规赛结束'} close={close}>
      <div className="seasonReport">
        <div className="between">
          <TeamName id={c.team} />
          <small>第 {c.season} 赛季</small>
        </div>
        <div className="seasonRecord">
          <div>
            <strong>
              {w} 胜 {l} 负
            </strong>
            <span>{w + l ? ((w * 100) / (w + l)).toFixed(1) + '% 胜率' : '尚未出赛'}</span>
          </div>
          <div>
            <b>{w + l ? (region ?? '联盟') + '第 ' + (rank + 1) + ' 名' : '暂无排名'}</b>
            <span>
              净胜分 {diff > 0 ? '+' : ''}
              {diff}
            </span>
          </div>
        </div>
        {done ? (
          <>
            {opponent !== undefined ? (
              <div className="roundOpponent">
                <b className="lime">晋级季后赛</b>
                <span>首轮{pair && pair[0] === c.team ? '主场迎战' : '客场挑战'}</span>
                <TeamName id={opponent} />
              </div>
            ) : (
              <p>
                本队未晋级。{region ? '东西区各前 8 名' : '联盟前 ' + c.field + ' 名'}
                进入季后赛，可继续观战或模拟剩余比赛。
              </p>
            )}
            <div className="actions">
              <button className="secondary" onClick={table}>
                查看积分榜
              </button>
              <button className="primary" onClick={close}>
                {pair ? '进入季后赛' : '观战季后赛'}
              </button>
            </div>
          </>
        ) : running ? (
          <>
            <progress aria-label="常规赛进度" value={preview.rounds.length} max={length} />
            <p role="status">
              已完成 {preview.rounds.length} / {length} 轮，取消将回到模拟前。
            </p>
            <button className="secondary" onClick={close}>
              取消模拟
            </button>
          </>
        ) : phase === 'failed' ? (
          <>
            <p role="alert">模拟中断，已保留原进度。请返回后重试。</p>
            <button className="secondary" onClick={close}>
              返回
            </button>
          </>
        ) : (
          <>
            <p>
              按当前阵容和战术模拟剩余 <b>{length - c.rounds.length} 轮</b>
              ，结算后自动保存。模拟将在季后赛首轮开始前停止。
            </p>
            <p>
              {c.hero < 0
                ? c.rounds.length === 0
                  ? '将结束季前交易和选秀，跳过逐轮训练。'
                  : '将跳过剩余轮次的训练。'
                : '将跳过逐轮训练和临场选择，待处理的生涯事件会保留。'}
            </p>
            <div className="actions">
              <button className="secondary" onClick={close}>
                返回
              </button>
              <button className="primary" onClick={() => setPhase('running')}>
                开始模拟
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}
