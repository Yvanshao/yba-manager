import { useState, useMemo, type CSSProperties } from 'react'
import { ArrowLeftRight, Check, ChevronRight, MoveRight } from 'lucide-react'
import { labels, skills, positions, styles, type Team, type Player } from '../game/league.ts'
import { cap, payroll, fit } from '../game/people.ts'
import { signatures, fact } from '../game/nba.ts'
import {
  identity,
  need,
  yearsLeft,
  asking,
  canReplace,
  activate,
  extend,
  draftPool,
  draft,
  pickNumber,
  offers,
  quote,
  exchange,
  type Terms,
} from '../game/world.ts'
import type { Career } from '../game/season.ts'
import { Emblem, Modal } from './Common.tsx'
import './market.css'

type Action = (description: string, apply: () => Career) => void
type Panel = { c: Career; slot: number; propose: Action }
function Salary({ cost }: { cost: number }) {
  return (
    <span className={cost > cap ? 'warning' : 'lime'}>
      {cost} / {cap} M
    </span>
  )
}
function Card({ t, p, label }: { t: Team; p: Player; label: string }) {
  const row = fact(p),
    stats = row?.stats
  return (
    <article className="gm-player" style={{ '--ink': t.color } as CSSProperties}>
      <small>
        <Emblem id={t.id} size={28} />
        {label} · {t.code ?? t.name}
      </small>
      <div>
        <strong>{p.overall}</strong>
        <h3>{p.name}</h3>
      </div>
      <b>
        {p.pos}　{p.age} 岁　潜力 {p.potential}
      </b>
      <p>
        {p.signature !== undefined ? signatures[p.signature] : styles[p.style]}　·　{p.salary} M ×{' '}
        {yearsLeft(p)} 季
      </p>
      {p.age >= 38 && <small className="warning">本赛季结束后退役</small>}
      {row && (
        <small>
          {stats
            ? row.statYear +
              ' ' +
              row.statTeam +
              ' · ' +
              stats.PPG +
              ' 分 / ' +
              stats.RPG +
              ' 板 / ' +
              stats.APG +
              ' 助'
            : '无匹配数据 · 按位置估算'}
        </small>
      )}
    </article>
  )
}
function Comparison({ p, q }: { p: Player; q: Player }) {
  return (
    <div className="gm-compare">
      {skills.map((k, i) => (
        <div key={k}>
          <b className={p[k] > q[k] ? 'lime' : ''}>{p[k]}</b>
          <span>
            <i style={{ width: p[k] + '%' }} />
          </span>
          {labels[i]}
          <span>
            <i style={{ width: q[k] + '%' }} />
          </span>
          <b className={q[k] > p[k] ? 'lime' : ''}>{q[k]}</b>
        </div>
      ))}
    </div>
  )
}
function Trade({ c, slot, propose }: Panel) {
  const own = c.league[c.team],
    out = own.players[slot]
  const [target, setTarget] = useState(() => ({ club: (c.team + 1) % c.league.length, index: 0 }))
  const [terms, setTerms] = useState<Terms>('straight')
  const { club, index } = target
  const bids = useMemo(() => offers(c, slot).slice(0, 3), [c, slot])
  const other = c.league[club]
  const { p, reason, cost, theirCost, counter, margin } = quote(c, slot, club, index, terms)
  const fitAt = (player: Player, t: Team) => fit(player, t.plan, positions.indexOf(player.pos))
  const incomingFit = fitAt(out, other) - fitAt(p, other)
  const gap = need(other)
  const style = identity(other)
  const source = terms === 'give' ? c.team : club
  const note =
    terms === 'straight'
      ? '不附选秀权'
      : (terms === 'give' ? '送出' : '收到') + '第 ' + pickNumber(c, source) + ' 顺位'
  return (
    <>
      <div className="gm-controls">
        <label>
          交易对象
          <select
            value={club}
            onChange={(e) => {
              setTarget({ club: +e.target.value, index: slot })
              setTerms('straight')
            }}
          >
            {c.league
              .filter((t) => t.id !== c.team)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          目标球员
          <select value={index} onChange={(e) => setTarget({ club, index: +e.target.value })}>
            {other.players.map((v, i) => (
              <option key={v.uid} value={i}>
                {v.pos} · {v.name} / {v.overall}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="gm-faceoff" key={out.uid + p.uid}>
        <Card t={own} p={out} label="送出" />
        <Card t={other} p={p} label="得到" />
      </div>
      <Comparison p={out} q={p} />
      <div className="gm-terms">
        {(['straight', 'give', 'take'] as const).map((v, i) => (
          <button
            key={v}
            aria-pressed={v === terms}
            disabled={
              (v === 'give' && c.picks[c.team] !== c.team) || (v === 'take' && c.picks[club] !== club)
            }
            onClick={() => setTerms(v)}
          >
            {['只换球员', '送首轮签', '索要首轮签'][i]}
          </button>
        ))}
      </div>
      <div className="gm-reply" aria-live="polite">
        <small>
          对方总经理　/　{style.culture}　·　优先补强{labels[gap]}
        </small>
        <p>
          {out.name} 能让我们在这个席位的{labels[gap]}从 {p[skills[gap]]} 变为 {out[skills[gap]]}
          ，战术适配
          {incomingFit > 0 ? '提高 ' + incomingFit : incomingFit < 0 ? '降低 ' + -incomingFit : '不变'}。
          {style.type === 0 ? '我们看重新秀潜力和廉价长约。' : style.goal + '是我们的目标。'}
        </p>
        <b className={reason ? 'warning' : 'lime'}>
          {reason || '同意交易'}　·　{note}
        </b>
        {!reason && p.pos !== out.pos && <p>位置不同，成交后请在球队阵容内检查轮换。</p>}
        {counter && (
          <button className="secondary" onClick={() => setTerms(counter)}>
            采纳反报价 · {counter === 'give' ? '加上你的首轮签' : '取消索要首轮签'}
          </button>
        )}
        {!reason && margin > 6 && terms !== 'take' && (
          <p className="warning">
            助理提醒　对方获益较多，试试{terms === 'give' ? '撤回附签' : '要求对方附签'}。
          </p>
        )}
      </div>
      <div className="gm-cost">
        <small>
          本队成交后 <Salary cost={cost} />
        </small>
        <small>
          对方成交后 <Salary cost={theirCost} />
        </small>
      </div>
      <button
        className="primary gm-main"
        disabled={!!reason}
        onClick={() =>
          propose(
            '送出 ' +
              out.name +
              '，从 ' +
              other.name +
              ' 得到 ' +
              p.name +
              '。' +
              note +
              '，本队工资变为 ' +
              cost +
              ' M。本季不能再次交易。',
            () => exchange(c, slot, p.uid, terms),
          )
        }
      >
        <ArrowLeftRight size={17} />
        确认方案
      </button>
      <p>每季仅在首轮比赛前可完成一笔交易。双方均需满足工资帽和各位置 1～3 人的要求。</p>
      {!!bids.length && (
        <div className="gm-bids">
          <h3>其他可成交方案</h3>
          {bids.map((b) => (
            <button
              key={b.p.uid}
              onClick={() => {
                setTarget({ club: b.club, index: b.index })
                setTerms(b.terms)
                document.getElementById('gm-sheet')?.scrollIntoView({ block: 'start' })
              }}
            >
              <Emblem id={b.club} size={26} />
              <span>
                {b.p.name} {b.terms === 'take' ? '＋首轮签' : ''}
              </span>
              <b>{b.p.overall}</b>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function Draft({ c, slot, propose }: Panel) {
  const t = c.league[c.team],
    out = t.players[slot]
  const [pick, set] = useState(c.team)
  const list = c.picks.flatMap((id, i) => (id === t.id ? [i] : []))
  const origin = list.includes(pick) ? pick : list[0]
  if (!list.length) return <p>本季首轮签已全部使用或送出。下季将重新分配。</p>
  const board = draftPool(c, origin)
  const p = board.find((a) => a.pos === out.pos)!
  const cost = payroll(t) - out.salary + p.salary
  return (
    <>
      <div className="gm-draft">
        <strong>#{pickNumber(c, origin)}</strong>
        <div>
          <div className="eyebrow">DRAFT　/　S{c.season}</div>
          <select aria-label="使用首轮签" value={origin} onChange={(e) => set(+e.target.value)}>
            {list.map((i) => (
              <option key={i} value={i}>
                {c.league[i].name}首轮签
              </option>
            ))}
          </select>
        </div>
      </div>
      <p>
        首季按固定抽签分配，后续按上季常规赛倒序。每枚签有五名模拟新秀备选，选择不同位置的离队球员可切换人选。
      </p>
      <div className="gm-board">
        {board.map((v) => (
          <div key={v.uid} className={v.pos === out.pos ? 'active' : ''}>
            <small>
              {v.pos} · 潜力 {v.potential}
            </small>
            <b>{v.name}</b>
            <strong>{v.overall}</strong>
          </div>
        ))}
      </div>
      <div className="gm-faceoff">
        <Card t={t} p={out} label="离队" />
        <Card t={t} p={p} label="新秀" />
      </div>
      <Comparison p={out} q={p} />
      <div className="gm-cost">
        选中后工资 <Salary cost={cost} />
      </div>
      <button
        className="primary gm-main"
        disabled={cost > cap}
        onClick={() =>
          propose(
            '使用 ' +
              c.league[origin].name +
              ' 首轮签选中 ' +
              p.name +
              '，' +
              out.name +
              ' 将进入自由市场。',
            () => draft(c, slot, origin),
          )
        }
      >
        选中 {p.name}
        <MoveRight size={16} />
      </button>
      <p>须在开赛前主动选秀。未使用的签将在季末自动填补到期空位，无合适空位则失效。</p>
    </>
  )
}
function Contracts({ c, propose }: Omit<Panel, 'slot'>) {
  const t = c.league[c.team]
  return (
    <>
      <h2>合同与续约</h2>
      <p>
        合同最后一年可提前续约，新工资立即生效，合同延长至 S{c.season + 2}
        。未续约的球员在季末进入自由市场，空位由未用首轮签、预备队或底薪新人补齐。38
        岁及以上的非主角球员季末退役。
      </p>
      {[...t.players]
        .sort((a, b) => yearsLeft(a) - yearsLeft(b) || b.salary - a.salary)
        .map((p) => {
          const cost = payroll(t) - p.salary + asking(p)
          return (
            <div className="gm-contract" key={p.uid}>
              <div>
                <b>{p.name}</b>
                <small>
                  {p.pos}　{p.age} 岁 · {p.overall} OVR
                </small>
              </div>
              <div>
                <b>{p.salary} M</b>
                <small>剩 {yearsLeft(p)} 季</small>
              </div>
              {p.age >= 38 ? (
                <small>季末退役</small>
              ) : yearsLeft(p) === 1 ? (
                <button
                  className="secondary"
                  disabled={cost > cap}
                  onClick={() =>
                    propose(
                      p.name +
                        ' 年薪从 ' +
                        p.salary +
                        ' M 调整为 ' +
                        asking(p) +
                        ' M，合同延长至 S' +
                        (c.season + 2) +
                        '。续约后总工资 ' +
                        cost +
                        ' M。',
                      () => extend(c, t.players.indexOf(p)),
                    )
                  }
                >
                  {cost > cap ? '超帽' : '续约'} {asking(p)} M
                </button>
              ) : (
                <small>合同期内</small>
              )}
            </div>
          )
        })}
    </>
  )
}
function Reserves({ c, propose, slot }: Panel) {
  const t = c.league[c.team],
    out = t.players[slot]
  return (
    <>
      <h2>预备队 · {t.reserves?.length ?? 0} 人</h2>
      <p>
        仅十人比赛名单计薪。开赛前可调整，须保留各位置 1～3
        人。预备队合同到期后系统优先保留有发展空间、适配体系的人选。
      </p>
      {t.reserves?.map((p) => {
        const cost = payroll(t) - out.salary + p.salary
        const reason = !canReplace(t, out, p) ? '位置冲突' : cost > cap ? '超帽' : ''
        return (
          <div className="gm-contract" key={p.uid}>
            <div>
              <b>{p.name}</b>
              <small>
                {p.pos}　{p.age} 岁 · {p.overall} OVR / 潜力 {p.potential}
              </small>
            </div>
            <div>
              <b>{p.salary} M</b>
              <small>剩 {yearsLeft(p)} 季</small>
            </div>
            <button
              className="secondary"
              disabled={!!reason}
              onClick={() =>
                propose(
                  '激活 ' + p.name + '，' + out.name + ' 转入预备队，十人总工资 ' + cost + ' M。',
                  () => activate(c, slot, p.uid),
                )
              }
            >
              {reason || '激活'}
            </button>
          </div>
        )
      })}
    </>
  )
}
export function Market({ c, save }: { c: Career; save: (c: Career) => void }) {
  const t = c.league[c.team]
  const [tab, select] = useState(c.rounds.length || c.dealt ? 1 : 0)
  const [slot, choose] = useState(0)
  const [proposal, confirm] = useState<{ description: string; apply: () => Career } | null>(null)
  const [receipt, setReceipt] = useState('')
  const [error, warn] = useState('')
  const propose: Action = (description, apply) => {
    warn('')
    confirm({ description, apply })
  }
  const props = { c, slot, propose }
  const open = !c.rounds.length
  const lock = (tab !== 1 && tab !== 4 && !open) || (tab === 0 && c.dealt)
  const total = payroll(t)
  const picks = c.picks.filter((id) => id === c.team).length
  const moves = [...c.moves].reverse()
  return (
    <section className="gm">
      <div className="gm-head" style={{ '--ink': t.color } as CSSProperties}>
        <div>
          <div className="eyebrow">FRONT OFFICE　/　S{c.season}</div>
          <h2>{t.name}</h2>
          <small>
            {open ? '季前交易窗口' : '常规交易窗口已关闭'}　·　{picks} 枚首轮签
          </small>
        </div>
        <div>
          <small>工资空间 · 模拟年薪</small>
          <strong>{cap - total} M</strong>
          <div className="gm-meter">
            <i style={{ width: Math.min(100, (100 * total) / cap) + '%' }} />
          </div>
          <small>
            {total} / {cap} M
          </small>
        </div>
      </div>
      <div className="gm-tabs">
        {['交易谈判', '合同续约', '首轮选秀', '预备队', '联盟动态'].map((v, i) =>
          i === 3 && !t.reserves?.length ? null : (
            <button
              key={i}
              aria-pressed={tab === i}
              onClick={() => {
                select(i)
                setReceipt('')
              }}
            >
              {v}
            </button>
          ),
        )}
      </div>
      {receipt && (
        <div key={receipt} role="status" className="gm-done">
          <Check size={18} />
          {receipt}
        </div>
      )}
      <div className="gm-workspace">
        <aside>
          <h3>{tab === 1 || tab === 4 ? '本季工资分布' : '选择本队球员'}</h3>
          {tab !== 1 && tab !== 4 && (
            <select
              aria-label="本队交易或替换球员"
              value={slot}
              onChange={(e) => choose(+e.target.value)}
            >
              {t.players.map((p, i) => (
                <option key={p.uid} value={i}>
                  {p.pos} · {p.name} / {p.overall}
                </option>
              ))}
            </select>
          )}
          <div className="gm-roster">
            {t.players.map((p, i) =>
              tab === 1 || tab === 4 ? (
                <div key={p.uid} className="gm-salary">
                  <span>{p.name}</span>
                  <b>{p.salary} M</b>
                  <i style={{ width: Math.min(100, (p.salary * 100) / 30) + '%' }} />
                </div>
              ) : (
                <button key={p.uid} aria-pressed={slot === i} onClick={() => choose(i)}>
                  <small>{p.pos}</small>
                  <span>{p.name}</span>
                  <b>{p.overall}</b>
                </button>
              ),
            )}
          </div>
        </aside>
        <div id="gm-sheet" className="gm-sheet">
          {lock ? (
            <p>
              {c.dealt && tab === 0 ? '本季交易已完成。' : '开赛后名单调整与主动选秀已关闭。'}
              仍可续约，或在「培养签约」签下自由球员。
            </p>
          ) : tab === 0 ? (
            <Trade {...props} />
          ) : tab === 1 ? (
            <Contracts {...props} />
          ) : tab === 2 ? (
            <Draft {...props} />
          ) : tab === 3 ? (
            <Reserves {...props} />
          ) : (
            <>
              <h2>联盟动态 · S{c.season}</h2>
              {moves.length ? (
                moves.map((line, i) => (
                  <p className="gm-line" key={i}>
                    {line}
                  </p>
                ))
              ) : (
                <p>本季暂无人员变动。其他球队将在休赛期进行交易、选秀和签约。</p>
              )}
            </>
          )}
        </div>
      </div>
      {proposal && (
        <Modal title="确认操作" close={() => confirm(null)}>
          <p>{proposal.description}</p>
          {error && (
            <p role="alert" className="warning">
              {error}
            </p>
          )}
          <div className="actions">
            <button className="secondary" onClick={() => confirm(null)}>
              取消
            </button>
            <button
              className="primary"
              onClick={() => {
                try {
                  const next = proposal.apply()
                  save(next)
                  setReceipt(next.moves.at(-1) ?? '操作已完成')
                  confirm(null)
                  document.querySelector('.gm-tabs')?.scrollIntoView({ block: 'start' })
                } catch (e) {
                  warn((e as Error).message)
                }
              }}
            >
              确认执行
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
