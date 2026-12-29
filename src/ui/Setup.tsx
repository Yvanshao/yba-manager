import { useState } from 'react'
import { Check, FileUp } from 'lucide-react'
import { teams, positions, type Team } from '../game/league.ts'
import { market, cap } from '../game/people.ts'
import { expansion, parseLeague, leagueTemplate, type Brand } from '../game/editor.ts'
import { createCareer, type Career } from '../game/season.ts'
import { Modal, Emblem, LeagueContext } from './Common.tsx'
export const seed = () => crypto.getRandomValues(new Uint32Array(1))[0]
export function Editor({
  league,
  apply,
  close,
}: {
  league: Team[]
  apply: (t: Team[]) => void
  close: () => void
}) {
  const [text, edit] = useState(() => leagueTemplate(league))
  const [error, setError] = useState('')
  return (
    <Modal title="联盟数据工坊" close={close}>
      <p>
        可直接编辑下方名单，或载入你有权使用的 YBA-2 文件。4～30 队，每队 10 人，前五人先发。五项能力
        35～99，队内号码不重复。仅用于新生涯。导出为十人自定义名单，不含预备队、合同或 NBA 分区。
      </p>
      <div className="actions">
        <a
          className="secondary"
          download="YBA-2.json"
          href={'data:application/json;charset=utf-8,' + encodeURIComponent(text)}
        >
          导出 JSON
        </a>
        <label className="secondary">
          <FileUp size={15} />
          载入文件
          <input
            type="file"
            hidden
            accept=".json"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (f) {
                if (f.size > 500000) {
                  setError('文件超过 500 KB')
                  return
                }
                edit(await f.text())
                setError('')
              }
            }}
          />
        </label>
        <button className="secondary" onClick={() => edit(leagueTemplate())}>
          原版模板
        </button>
      </div>
      <textarea
        spellCheck={false}
        aria-label="联盟 JSON"
        value={text}
        onChange={(e) => edit(e.target.value)}
      />
      {error && (
        <p role="alert" className="warning">
          {error}
        </p>
      )}
      <button
        className="primary"
        onClick={() => {
          try {
            apply(parseLeague(text))
          } catch (e) {
            setError(e instanceof SyntaxError ? 'JSON 语法错误，请检查括号与逗号' : (e as Error).message)
          }
        }}
      >
        验证并应用
      </button>
    </Modal>
  )
}
export function Expansion({
  league,
  manager,
  fantasy,
  start,
  close,
}: {
  league: Team[]
  manager: string
  fantasy: boolean
  start: (c: Career) => void
  close: () => void
}) {
  const [brand, set] = useState<Brand>({
    city: '云州',
    name: '流星',
    color: '#c2f658',
    shade: '#137567',
    kit: 1,
    badge: 0,
  })
  const choices = positions.map((pos) =>
    league
      .flatMap((t, j) =>
        t.players.map((p, i) => ({
          value: j * 10 + i,
          label: t.name + ' · ' + p.name + ' ' + p.overall + ' / ' + p.salary,
          pos: p.pos,
          i,
        })),
      )
      .filter((v) => v.pos === pos && v.i >= 5),
  )
  const [draft, pick] = useState(() => choices.map((a, i) => a[i % a.length]?.value ?? -1))
  const [signings, sign] = useState([5, 6, 7, 8, 9])
  const pool = market(1)
  let data: Team[] | undefined,
    err = ''
  try {
    data = expansion(league, brand, draft, signings)
  } catch (e) {
    err = (e as Error).message
  }
  const t = data?.at(-1) ?? { ...teams[0], ...brand }
  const salary =
    draft.reduce((n, id) => n + (league[Math.floor(id / 10)]?.players[id % 10]?.salary ?? 0), 0) +
    signings.reduce((n, i) => n + pool[i].salary, 0)
  return (
    <Modal title="组建扩军球队" close={close}>
      <div className="row clubDesign">
        <LeagueContext.Provider value={[t]}>
          <Emblem id={0} size={56} />
        </LeagueContext.Provider>
        <label>
          城市
          <input
            maxLength={5}
            value={brand.city}
            onChange={(e) => set({ ...brand, city: e.target.value })}
          />
        </label>
        <label>
          队名
          <input
            maxLength={7}
            value={brand.name}
            onChange={(e) => set({ ...brand, name: e.target.value })}
          />
        </label>
      </div>
      <div className="fields">
        <label>
          图腾
          <select value={brand.badge} onChange={(e) => set({ ...brand, badge: +e.target.value })}>
            {teams.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name.slice(2)}
              </option>
            ))}
          </select>
        </label>
        <label>
          球衣
          <select value={brand.kit} onChange={(e) => set({ ...brand, kit: +e.target.value })}>
            {['经典', '腰线', '竖纹'].map((v, i) => (
              <option value={i} key={i}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          主色
          <input
            type="color"
            value={brand.color}
            onChange={(e) => set({ ...brand, color: e.target.value })}
          />
        </label>
        <label>
          辅色
          <input
            type="color"
            value={brand.shade}
            onChange={(e) => set({ ...brand, shade: e.target.value })}
          />
        </label>
      </div>
      <p>
        系统优先安排同位置强者首发。每个位置从未受保护的替补中选 1 人，再签 1 位自由球员。数字为综合 /
        年薪（百万）。
      </p>
      <div className="draft">
        <small>POS</small>
        <small>扩军选秀</small>
        <small>自由签约</small>
      </div>
      {positions.map((pos, i) => (
        <div key={i} className="draft">
          <b>{pos}</b>
          <select
            aria-label={pos + ' 选秀'}
            value={draft[i]}
            onChange={(e) => pick(draft.map((v, j) => (i === j ? +e.target.value : v)))}
          >
            {choices[i].map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select
            aria-label={pos + ' 签约'}
            value={signings[i]}
            onChange={(e) => sign(signings.map((v, j) => (i === j ? +e.target.value : v)))}
          >
            {pool.map(
              (p, j) =>
                p.pos === pos && (
                  <option value={j} key={j}>
                    {p.name} {p.overall} / {p.salary}
                  </option>
                ),
            )}
          </select>
        </div>
      ))}
      <p className={err ? 'warning' : 'lime'}>
        {err || '球员工资'} · {salary} / {cap} M
      </p>
      <button
        className="primary"
        disabled={!data}
        onClick={() => {
          if (data) start(createCareer(manager, league.length, seed(), data, -1, fantasy))
        }}
      >
        <Check size={16} />
        确认建队并开赛
      </button>
    </Modal>
  )
}
