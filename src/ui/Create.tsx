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
} from 'lucide-react'
import { teams } from '../game/league.ts'
import { Emblem, Heading, Scene } from './Common.tsx'
export function Create({ start }: { start: (manager: string, team: number) => void }) {
  const [manager, setManager] = useState('')
  const [id, select] = useState(0)
  const t = teams[id]
  return (
    <>
      <Heading overline="NEW CAREER">创建经理生涯</Heading>
      <form
        className="create"
        onSubmit={(e) => {
          e.preventDefault()
          start(manager.trim() || 'Yvan', id)
        }}
      >
        <section>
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
          <div className="between choose">
            <h2 className="label">
              <UsersRound />
              选择执教球队
            </h2>
            <span>8 支球队</span>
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
        </section>
        <aside className="card preview" style={{ '--team': t.color } as CSSProperties}>
          <div className="art">
            <Scene id={id} />
            <span className="venue">
              <MapPin size={13} />
              {t.arena}
            </span>
          </div>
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
          </div>
        </aside>
      </form>
    </>
  )
}
