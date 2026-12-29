import { useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  Check,
  UserRound,
  UsersRound,
  Shield,
  Crosshair,
  ChartNoAxesColumn,
  MapPin,
  BriefcaseBusiness,
  Plus,
  Database,
} from 'lucide-react'
import { teams as original } from '../game/league.ts'
import { createCareer, type Career } from '../game/season.ts'
import { assess } from '../game/people.ts'
import { Editor, Expansion, PlayerSetup, seed } from './Setup.tsx'
import { Emblem, Heading, Scene, LeagueContext } from './Common.tsx'
export function Create({ start }: { start: (c: Career) => void }) {
  const [manager, setManager] = useState('')
  const [id, select] = useState(0)
  const [teams, change] = useState(() => original.map(assess))
  const [panel, show] = useState(''),
    [player, mode] = useState(false),
    [fantasy, toggle] = useState(false)
  const t = teams[id]
  const name = manager.trim() || 'Yvan'
  return (
    <LeagueContext.Provider value={teams}>
      <div className="between intro">
        <Heading overline="CAREER SELECT">开启篮球生涯</Heading>
        <div className="modes">
          {['经理生涯', '球员生涯'].map((v, i) => {
            const Icon = i ? UserRound : BriefcaseBusiness
            return (
              <button key={v} aria-pressed={player === (i === 1)} onClick={() => mode(i === 1)}>
                <Icon size={18} />
                {v}
              </button>
            )
          })}
        </div>
      </div>
      <form
        className="create"
        onSubmit={(e) => {
          e.preventDefault()
          if (!player) start(createCareer(name, id, seed(), teams, -1, fantasy))
        }}
      >
        <section>
          {!player && (
            <>
              <label className="label" htmlFor="manager">
                <UserRound />
                经理姓名
              </label>
              <div className="input">
                <input
                  id="manager"
                  value={manager}
                  placeholder="输入经理姓名（默认 Yvan）"
                  maxLength={12}
                  onChange={(e) => setManager(e.target.value)}
                />
                <small>{manager.length} / 12</small>
              </div>
            </>
          )}
          <div className="between choose">
            <h2 className="label">
              <UsersRound />
              {player ? '选择签约球队' : '选择执教球队'}
            </h2>
            <button className="plain" type="button" onClick={() => show('data')}>
              <Database size={15} />
              {teams.length} 队 · 导入 / 编辑
            </button>
          </div>
          <div className="clubs">
            {teams.map((team) => (
              <button
                type="button"
                key={team.id}
                aria-pressed={id === team.id}
                onClick={() => select(team.id)}
                style={{ '--team': team.color } as CSSProperties}
              >
                <Emblem id={team.id} size={58} />
                <span>
                  <b>{team.name}</b>
                  <small>{team.en}</small>
                </span>
                {id === team.id && (
                  <i>
                    <Check size={15} strokeWidth={3.5} />
                  </i>
                )}
              </button>
            ))}
          </div>
          <div className="between rules">
            <label>
              <input type="checkbox" checked={fantasy} onChange={(e) => toggle(e.target.checked)} />
              {fantasy ? '幻想规则 · 吉祥物增益' : '写实规则 · 无特殊加成'}
            </label>
            {!player && (
              <button className="plain lime" type="button" onClick={() => show('expand')}>
                <Plus size={15} />
                自建球队
              </button>
            )}
          </div>
        </section>
        <aside className="card preview" style={{ '--team': t.color } as CSSProperties}>
          {!player && (
            <div className="art">
              <Scene id={id} />
              <span className="venue">
                <MapPin size={13} />
                {t.arena}
              </span>
            </div>
          )}
          <div className="profile">
            <div className="between">
              <div>
                <div className="row">
                  <h2>{t.name}</h2>
                  <span className="tag">{t.style}</span>
                </div>
                <small>{t.en}</small>
              </div>
              <div className="ovr">
                {t.overall}
                <small>OVR</small>
              </div>
            </div>
            {player ? (
              <PlayerSetup league={teams} id={id} fantasy={fantasy} start={start} />
            ) : (
              <>
                <div className="metrics">
                  {['进攻', '防守', '篮板'].map((name, i) => {
                    const Icon = [Crosshair, Shield, ChartNoAxesColumn][i]
                    return (
                      <div key={name}>
                        <Icon size={16} />
                        {name}
                        <span className="bar">
                          <i style={{ width: t.ratings[i] + '%' }} />
                        </span>
                        <b>{t.ratings[i]}</b>
                      </div>
                    )
                  })}
                </div>
                <button className="primary big">
                  开启生涯
                  <ArrowRight size={21} />
                </button>
              </>
            )}
          </div>
        </aside>
      </form>
      {panel === 'data' && (
        <Editor
          league={teams}
          close={() => show('')}
          apply={(t) => {
            change(t)
            select(0)
            show('')
          }}
        />
      )}
      {panel === 'expand' && (
        <Expansion
          league={teams}
          manager={name}
          fantasy={fantasy}
          start={start}
          close={() => show('')}
        />
      )}
    </LeagueContext.Provider>
  )
}
