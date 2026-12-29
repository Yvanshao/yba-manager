import { useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  Check,
  UserRound,
  UsersRound,
  BriefcaseBusiness,
  Plus,
  Database,
  Search,
  ScanFace,
} from 'lucide-react'
import { positions, type Team } from '../game/league.ts'
import { createCareer, type Career } from '../game/season.ts'
import { payroll, cap, assess, uniqueNumbers } from '../game/people.ts'
import { world } from '../game/world.ts'
import { nba, editions, fact } from '../game/nba.ts'
import { Editor, Expansion, seed } from './Setup.tsx'
import { Recruit } from './Recruit.tsx'
import { Emblem, Scene, LeagueContext } from './Common.tsx'
import { PlayerFacts } from './Facts.tsx'

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
const roster = (t: Team) => [...t.players, ...(t.reserves ?? [])]
export function Create({ start }: { start: (c: Career) => void }) {
  const [manager, rename] = useState('')
  const [id, select] = useState(22)
  const [league, change] = useState(() => nba())
  const [panel, show] = useState('')
  const [mode, setMode] = useState(0)
  const [fantasy, toggle] = useState(false)
  const [side, filter] = useState('')
  const [query, search] = useState('')
  const [selection, choose] = useState('')
  const t = league[id],
    real = !!t.code
  const historic = t.edition === '2024-25',
    edition = editions[Number(historic)]
  const name = manager.trim() || 'Yvan'
  const matches = (str: string) => normalize(str).includes(normalize(query.trim()))
  const compare = roster(t).sort((a, b) => b.overall - a.overall)
  const p =
    compare.find((p) => p.uid === selection) ??
    compare.find((p) => matches(p.name + ' ' + (fact(p)?.name ?? ''))) ??
    compare[0]
  const teams = league.filter(
    (t) =>
      (!side || t.conference === side) &&
      (matches(t.name + ' ' + t.en + ' ' + t.code + ' ' + t.division) ||
        roster(t).some((p) => matches(p.name + ' ' + (fact(p)?.name ?? '')))),
  )
  const first = query.trim() ? id : 22
  const sorted = real ? teams.sort((a, b) => Number(b.id === first) - Number(a.id === first)) : teams
  function subtitle(team: Team) {
    const matched =
      query.trim() && roster(team).find((p) => matches(p.name + ' ' + (fact(p)?.name ?? '')))
    return matched ? matched.name : team.code ? team.code + '　/　' + team.division : team.en
  }
  const updateLeague = (list: Team[]) => {
    change(list)
    select(list[0].code ? 22 : 0)
    filter('')
    search('')
    choose('')
    show('')
  }
  function launch() {
    const clubs = structuredClone(league)
    if (!mode) return start(createCareer(name, id, seed(), clubs, -1, fantasy))
    const target = clubs[id]
    let index = target.players.findIndex((a) => a.uid === p.uid)
    if (index < 0) {
      index = positions.indexOf(p.pos) + 5
      const bench = target.reserves!
      const reserve = bench.findIndex((a) => a.uid === p.uid)
      bench[reserve] = target.players[index]
      target.players[index] = {
        ...p,
        salary: Math.min(p.salary, cap - payroll(target) + target.players[index].salary),
      }
      target.players = uniqueNumbers(target.players)
      clubs[id] = assess(target)
    }
    const c = createCareer(p.name, id, seed(), clubs, index, fantasy)
    c.life!.focus = p.style
    c.life!.years = p.years ?? 1
    c.life!.promise = c.plan.lineup.indexOf(index) < 5 ? 24 : 10
    start(c)
  }
  return (
    <LeagueContext.Provider value={league}>
      <div className="launchHeader">
        <div>
          <div className="eyebrow">
            <i />
            CAREER SELECT　/　03
          </div>
          <h1>{['选择你的主队', '打造专属新秀', '接管球员生涯'][mode]}</h1>
        </div>
        <div className="modes">
          {['经理生涯', '自创新秀', '现有球员'].map((v, i) => {
            const Icon = [BriefcaseBusiness, UserRound, ScanFace][i]
            return (
              <button key={v} aria-pressed={mode === i} onClick={() => setMode(i)}>
                <Icon size={17} />
                {v}
              </button>
            )
          })}
        </div>
      </div>
      <div className="leagueRail">
        <select
          aria-label="选择联盟"
          value={
            real
              ? historic
                ? 'historic'
                : 'nba'
              : league[0].players[0].uid.startsWith('i')
                ? 'edited'
                : league.length
          }
          onChange={(e) =>
            updateLeague(
              e.target.value === 'nba'
                ? nba()
                : e.target.value === 'historic'
                  ? nba(true)
                  : world(+e.target.value),
            )
          }
        >
          <option value="nba">NBA　2026–27 · 30 队</option>
          <option value="historic">NBA　2024–25 · 历史</option>
          {[30, 16, 8].map((n) => (
            <option key={n} value={n}>
              原创 YBA · {n} 队
            </option>
          ))}
          {!real && league[0].players[0].uid.startsWith('i') && (
            <option value="edited">自定义 · {league.length} 队</option>
          )}
        </select>
        <label>
          <input type="checkbox" checked={fantasy} onChange={(e) => toggle(e.target.checked)} />
          {fantasy ? '幻想 · 吉祥物增益' : '写实 · 无特殊加成'}
        </label>
        <button className="plain" onClick={() => show('data')}>
          <Database size={15} />
          导入 / 编辑
        </button>
        {!mode && (
          <button className="plain lime" onClick={() => show('expand')}>
            <Plus size={16} />
            自建球队
          </button>
        )}
      </div>
      {mode === 1 ? (
        <Recruit
          key={league[0].name + league.length + t.edition}
          league={league}
          fantasy={fantasy}
          start={start}
        />
      ) : (
        <div className="clubPicker" style={{ '--team': t.color } as CSSProperties}>
          <section className="directory">
            <div className="directoryTop">
              {real ? (
                <div className="switches">
                  {['', '东区', '西区'].map((s, i) => (
                    <button
                      aria-pressed={side === s}
                      key={i}
                      onClick={() => {
                        filter(s)
                        search('')
                        if (s && t.conference !== s) select(s === '东区' ? 0 : 22)
                      }}
                    >
                      {s || '全部'}
                    </button>
                  ))}
                </div>
              ) : (
                <h2 className="row">
                  <UsersRound />
                  {league.length} 队
                </h2>
              )}
              <label>
                <Search size={16} />
                <input
                  aria-label="搜索球队或球员"
                  type="search"
                  placeholder="球队 / 中英文姓名"
                  value={query}
                  onChange={(e) => {
                    const next = e.target.value
                    search(next)
                    choose('')
                    const key = normalize(next.trim())
                    const family = league
                      .flatMap((team) =>
                        side && team.conference !== side
                          ? []
                          : roster(team)
                              .filter((a) => a.name.split('·').at(-1) === key)
                              .map((a) => ({ a, team })),
                      )
                      .sort((a, b) => b.a.overall - a.a.overall)[0]
                    if (key && family) {
                      select(family.team.id)
                      choose(family.a.uid)
                      return
                    }
                    const found = league.filter(
                      (t) =>
                        (!side || t.conference === side) &&
                        normalize(
                          [
                            t.name,
                            t.en,
                            t.code,
                            t.division,
                            ...roster(t).flatMap((p) => [p.name, fact(p)?.name]),
                          ].join(' '),
                        ).includes(key),
                    )
                    if (key && found.length && !found.some((a) => a.id === id)) select(found[0].id)
                  }}
                />
              </label>
            </div>
            <div className="clubs" key={side + query + league.length}>
              {sorted.map((team) => (
                <button
                  key={team.id}
                  aria-pressed={id === team.id}
                  onClick={() => {
                    select(team.id)
                    choose('')
                  }}
                  style={{ '--team': team.color } as CSSProperties}
                >
                  <Emblem id={team.id} size={46} />
                  <span>
                    <b>{team.name}</b>
                    <small>{subtitle(team)}</small>
                  </span>
                  {id === team.id && (
                    <i>
                      <Check size={14} strokeWidth={3.5} />
                    </i>
                  )}
                </button>
              ))}
            </div>
            {!teams.length && (
              <p>
                没有找到匹配项。
                <button
                  className="plain lime"
                  onClick={() => {
                    search('')
                    filter('')
                  }}
                >
                  清空筛选
                </button>
              </p>
            )}
            {real && (
              <p className="credits">
                {edition.edition} 赛季页名单 · 每队十人轮换，其余为预备队。能力、薪资与合同均为模拟。
                <br />
                非官方作品 ·{' '}
                <a target="_blank" rel="noreferrer" href={edition.clubs[id].source}>
                  Wikipedia 贡献者
                </a>
                　
                <a href={edition.license} target="_blank" rel="noreferrer">
                  CC BY-SA 4.0
                </a>{' '}
                · 整理于 {edition.retrieved}
              </p>
            )}
          </section>
          <aside className="poster">
            <div className="art" key={t.name}>
              <Scene id={id} />
              <div className="posterText">
                <small>
                  {t.conference ?? 'YBA'}　/　{t.style}
                </small>
                <strong>{t.code ?? 'YBA'}</strong>
                <h2>{t.name}</h2>
              </div>
              <div className="teamScore">
                {t.overall}
                <small>OVR</small>
              </div>
            </div>
            <section>
              {mode === 0 ? (
                <>
                  <div className="unitGrade">
                    {['进攻', '防守', '篮板'].map((v, i) => (
                      <div key={i}>
                        {v} <b>{t.ratings[i]}</b>
                        <meter min="0" max="100" value={t.ratings[i]} />
                      </div>
                    ))}
                  </div>
                  <div className="between">
                    <h3>核心阵容</h3>
                    <small>薪资空间 {cap - payroll(t)} M</small>
                  </div>
                  <div className="stars">
                    {compare.slice(0, 3).map((a) => (
                      <div key={a.uid}>
                        <span>{a.pos}</span>
                        {a.name}
                        <b>{a.overall}</b>
                      </div>
                    ))}
                  </div>
                  <label className="boss">
                    <UserRound size={16} />
                    <input
                      id="manager"
                      aria-label="经理姓名"
                      value={manager}
                      maxLength={12}
                      placeholder="经理姓名（默认 Yvan）"
                      onChange={(e) => rename(e.target.value)}
                    />
                  </label>
                </>
              ) : (
                <>
                  <select aria-label="选择球员" value={p.uid} onChange={(e) => choose(e.target.value)}>
                    {compare.map((a) => (
                      <option key={a.uid} value={a.uid}>
                        {a.name} · {a.pos} · {a.overall}
                      </option>
                    ))}
                  </select>
                  <PlayerFacts p={p} />
                  <p>
                    {p.age} 岁 · {p.pos} ·{' '}
                    {t.players.includes(p) ? '沿用当前轮换席位' : '从预备队提拔至替补'}
                    {fact(p) ? ' · 模拟生涯' : ''}
                  </p>
                </>
              )}
              <button className="primary big" disabled={!teams.length} onClick={launch}>
                {mode ? '加入' + t.name : '开启生涯'}
                <ArrowRight size={20} />
              </button>
            </section>
          </aside>
        </div>
      )}
      {panel === 'data' && <Editor league={league} close={() => show('')} apply={updateLeague} />}
      {panel === 'expand' && (
        <Expansion
          league={league}
          manager={name}
          fantasy={fantasy}
          start={start}
          close={() => show('')}
        />
      )}
    </LeagueContext.Provider>
  )
}
