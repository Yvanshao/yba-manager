import { PlayerFacts } from './Facts.tsx'
import { Report } from './Recruit.tsx'
import { trainingLimit } from '../game/life.ts'
import { useState } from 'react'
import { skills, labels, positions, styles, offenses, type Player } from '../game/league.ts'
import {
  mascotFit,
  roles,
  habits,
  coach,
  fit,
  rating,
  ideas,
  staffPay,
  staffCap,
  chemistry,
  cap,
  payroll,
  traits,
  mascots,
} from '../game/people.ts'
import { train, sign, hire, nextPairs, recap, finals, type Career, type Total } from '../game/season.ts'
import { Modal, Portrait } from './Common.tsx'

export type Manage = { c: Career; save: (c: Career) => void }
export function Situation({ c }: { c: Career }) {
  const t = c.league[c.team],
    five = c.plan.lineup.slice(0, 5).map((i) => t.players[i])
  const avg = skills.map((k) => Math.round(five.reduce((a, p) => a + p[k], 0) / 5))
  const mismatch = five.filter((p, i) => p.pos !== positions[i]).map((p) => p.name)
  const strong = avg.indexOf(Math.max(...avg)),
    weak = avg.indexOf(Math.min(...avg))
  const { attack, defense } = chemistry(c.staff, c.plan, t.players)
  return (
    <div className="report">
      <b>首发分析</b>　{labels[strong]} {avg[strong]} · {labels[weak]} {avg[weak]}
      <p>
        {mismatch.length
          ? mismatch.join('、') + ' 错位，建议调整。'
          : avg[1] >= avg[0] + 3
            ? '外线占优，建议尝试更多三分。'
            : avg[0] >= avg[1] + 3
              ? '内线占优，建议让内线多拿球。'
              : '内外线均衡，可依据对方防守选择打法。'}
      </p>
      <small>
        教练与士气 · 进攻 {(attack * 100).toFixed(2)} / 防守 {(defense * 100).toFixed(2)} 个百分点
      </small>
    </div>
  )
}
function Line({ s }: { s?: Total }) {
  return s ? (
    <div className="numbers">
      {[s.games, ...[s.pts, s.reb, s.ast, s.stl, s.blk].map((v) => (v / s.games).toFixed(1))].map(
        (v, i) => (
          <div key={i}>
            <strong>{v}</strong>
            <small>{['场次', '得分', '篮板', '助攻', '抢断', '盖帽'][i]}</small>
          </div>
        ),
      )}
    </div>
  ) : (
    <p>尚未出场</p>
  )
}
export function Profile({ c, id, save }: Manage & { id: number }) {
  const p = c.league[c.team].players[id],
    slot = c.plan.lineup.indexOf(id)
  const a = skills.map((k) => p[k]),
    [index, pick] = useState<number>(0)
  return (
    <div className="profileData" key={p.uid}>
      <div className="between">
        <div className="row">
          <Portrait p={p} color={c.league[c.team].color} />
          <div>
            <h2>
              #{p.number}　{p.name}
            </h2>
            <p>
              {p.pos} · {p.age} 岁 · {p.height} cm / {p.weight} kg
            </p>
          </div>
        </div>
        <div className="ovr lime">
          {rating(p, c.plan, slot)}
          <small>实战评价</small>
        </div>
      </div>
      <div className="row pills">
        <span>{styles[p.style]}</span>
        <span>{traits[p.persona]}</span>
        <span>士气 {p.mood}</span>
        <span>潜力 {p.potential}</span>
      </div>
      <p>
        {slot < 5 ? '首发' : '替补'} {positions[slot % 5]} · {offenses[c.plan.offense]}适配{' '}
        {fit(p, c.plan, slot)} · 基础 {p.overall}
        <br />
        强项 {labels[a.indexOf(Math.max(...a))]} / 短板 {labels[a.indexOf(Math.min(...a))]} · 最佳位置{' '}
        {p.pos}
      </p>
      <PlayerFacts p={p} />
      <h3>本季场均 · 含季后赛</h3>
      <Line s={c.totals[p.uid]} />
      <div className="between">
        <h3>专项训练</h3>
        <small>每轮 1 次 · 上限 {trainingLimit(c, id, index)}</small>
      </div>
      <div className="training">
        {a.map((n, i) => (
          <button key={i} aria-pressed={index === i} onClick={() => pick(i)}>
            {labels[i]}
            <b key={n}>{n}</b>
            <meter min="0" max="99" value={n} />
          </button>
        ))}
      </div>
      <button
        className="primary"
        disabled={c.trained || a[index] >= trainingLimit(c, id, index) || !nextPairs(c).length}
        onClick={() => save(train(c, id, index))}
      >
        {c.trained
          ? '本轮训练已用'
          : !nextPairs(c).length
            ? '赛季结束'
            : a[index] >= trainingLimit(c, id, index)
              ? '已达上限'
              : '训练' + labels[index] + ' · +1～2'}
      </button>
      {c.trained && <p>{c.news[0]}</p>}
    </div>
  )
}
export function Archive({ c }: { c: Career }) {
  const history = finals(c).champion >= 0 ? [...c.history, recap(c)] : c.history
  return (
    <section className="card pad">
      <h2>
        生涯荣誉 · {history.filter((h) => h.champion === (h.club ?? c.league[c.team].name)).length} 冠
      </h2>
      {!history.length && <p>完成首个赛季后记录冠军、战绩及个人荣誉。</p>}
      {history
        .slice()
        .reverse()
        .map((h) => (
          <div className="report awards" key={h.season}>
            <b>
              S{h.season}　{h.w} 胜 {h.l} 负
            </b>
            　冠军 {h.champion}
            <p className="lime">{h.award}</p>
            {h.mvp && (
              <p>
                MVP {h.mvp} · 最佳新秀 {h.rookie ?? '空缺'}
              </p>
            )}
            {!!h.moves?.length && (
              <details>
                <summary>人员变动</summary>
                {h.moves.map((m, i) => (
                  <p key={i}>{m}</p>
                ))}
              </details>
            )}
            {h.table && (
              <details>
                <summary>当季排名</summary>
                {h.table.map((a, i) => (
                  <p key={a.id}>
                    {i + 1}　{c.league[a.id]?.name}　{a.w} 胜 {a.l} 负
                  </p>
                ))}
              </details>
            )}
            {h.personal && <Line s={h.personal} />}
          </div>
        ))}
    </section>
  )
}
export function Development({ c, save }: Manage) {
  const t = c.league[c.team],
    personal = c.hero >= 0
  const [id, set] = useState(personal ? c.hero : 0)
  const [search, query] = useState('')
  const [affordable, limit] = useState(false)
  const [offer, select] = useState<Player | null>(null)
  const p = t.players[id]
  const available = c.pool
    .filter(
      (a) =>
        !c.released?.includes(a.uid) &&
        a.pos === p.pos &&
        a.name.toLowerCase().includes(search.trim().toLowerCase()) &&
        (!affordable || a.salary <= cap - payroll(t) + p.salary),
    )
    .sort((a, b) => b.overall - a.overall)
  return (
    <div className="office">
      <section className="card pad">
        {personal ? (
          <p>教练信任 {c.trust} / 25 · 表现和成长决定同位置竞争</p>
        ) : (
          <select aria-label="培养对象" value={id} onChange={(e) => set(+e.target.value)}>
            {t.players.map((p, i) => (
              <option key={i} value={i}>
                {p.pos} · {p.name}
              </option>
            ))}
          </select>
        )}
        <Profile id={id} c={c} save={save} />
      </section>
      {personal ? (
        <div>
          <Report c={c} />
          <Archive c={c} />
        </div>
      ) : (
        <section className="card pad">
          <h2>自由球员市场</h2>
          <p>
            工资 {payroll(t)} / {cap} M · 可用 {cap - payroll(t)} M<br />
            签下同位置球员将直接替换 {p.name}（{p.salary} M），原队员转入自由市场，本季不能回签。
          </p>
          <label className="boss">
            <input
              type="search"
              aria-label="自由球员姓名"
              placeholder="按姓名查找"
              value={search}
              onChange={(e) => query(e.target.value)}
            />
          </label>
          <label>
            <input type="checkbox" checked={affordable} onChange={(e) => limit(e.target.checked)} />{' '}
            只看预算内　·　{available.length} 名 {p.pos}
          </label>
          {!available.length && <p>该条件下暂无可签球员。可切换培养对象或清除筛选。</p>}
          {available.map((a) => {
            const over = payroll(t) - p.salary + a.salary > cap && a.salary >= p.salary
            return (
              <div className="between report" key={a.uid}>
                <div>
                  <b>
                    {a.name} · {a.overall} OVR
                  </b>
                  <p>
                    {a.age} 岁 · {styles[a.style]} · {a.salary} M × {a.years ?? 2} 季
                  </p>
                </div>
                <button className="secondary" disabled={over} onClick={() => select(a)}>
                  {over ? '超预算' : '签约'}
                </button>
              </div>
            )
          })}
          {offer && (
            <Modal title="确认签约" close={() => select(null)}>
              <p>
                {offer.name} 将接替 {p.name}。年薪支出变为 {payroll(t) - p.salary + offer.salary}{' '}
                M，原球员将离队。
              </p>
              <button
                className="primary"
                onClick={() => {
                  save(sign(c, id, offer.uid))
                  select(null)
                }}
              >
                确认签约
              </button>
            </Modal>
          )}
        </section>
      )}
    </div>
  )
}
export function Staff({ c, save }: Manage) {
  const [role, choose] = useState(0)
  const team = c.league[c.team],
    k = c.staff[role],
    stats = chemistry(c.staff, c.plan, team.players)
  return (
    <div className="office">
      <section className="card pad">
        <h2>
          教练组 · {staffPay(c.staff)} / {staffCap} M
        </h2>
        <p>
          理念协调 {stats.cohesion} · 主帅与先发契合 {stats.affinity}%<br />
          训练效率 {Math.round(stats.growth * 100)} · 体能管理 {Math.round(stats.fitness * 100)}
        </p>
        <div className="staff">
          {c.staff.map((v, i) => (
            <button className="secondary" key={i} aria-pressed={i === role} onClick={() => choose(i)}>
              <small>{roles[i]}</small>
              <b>{v.name}</b>
              <span>{ideas[v.idea]}</span>
              <span>{v.level}</span>
            </button>
          ))}
        </div>
        <p>
          {k.name} · {habits[k.trait]} · {k.years} 季合同 · {k.cost} M<br />
          磨合 {k.familiar} / 5 场 ·{' '}
          {
            [
              '协调全队，影响发挥和士气',
              '进攻理念与打法一致时提高命中率',
              '外线或内线专精，降低对手命中率',
              '训练更容易额外提升一点能力',
              '减缓后程命中率下降',
            ][role]
          }
        </p>
        {k.pro && (
          <label>
            <input
              type="checkbox"
              checked={k.registered}
              onChange={() =>
                save({
                  ...c,
                  staff: c.staff.map((v) => (v === k ? { ...v, registered: !v.registered } : v)),
                })
              }
            />{' '}
            注册为应急队员 · 前职业球员
          </label>
        )}
        <Situation c={c} />
      </section>
      <section>
        <div className="card pad">
          <h2>聘请{roles[role]}</h2>
          <p>新聘教练替换现任，重新磨合。理念依次适配均衡、外线、内线，体能教练对应慢、中、快节奏。</p>
          {ideas.map((name, i) => {
            const candidate = coach(role, i, c.season, c.team)
            const hired =
              candidate.name === k.name && candidate.idea === k.idea && candidate.cost === k.cost
            const over = staffPay(c.staff) - k.cost + candidate.cost > staffCap
            return (
              <div className="between report" key={i}>
                <div>
                  <b>
                    {candidate.name} · {candidate.level}　{name}
                  </b>
                  <p>
                    {habits[candidate.trait]} · 2 季 · {candidate.cost} M{' '}
                    {candidate.pro ? '· 前职业' : ''}
                  </p>
                </div>
                <button
                  className="secondary"
                  disabled={hired || over}
                  onClick={() => save(hire(c, candidate))}
                >
                  {hired ? '在任' : over ? '超预算' : '聘用'}
                </button>
              </div>
            )
          })}
        </div>
        <div className="card pad">
          <h2>主场吉祥物</h2>
          <p>写实规则仅保留视觉表现。幻想规则在主场提供微量加成，放宽教练应急注册要求。</p>
          <p className={c.fantasy ? 'lime' : ''}>
            {
              [
                '先发平均士气低于 60',
                '先发防守达到 81',
                '先发终结或三分达到 82',
                '先发篮板达到 80',
                '使用快速推进',
              ][c.mascot]
            }{' '}
            · {mascotFit(team.players, c.plan, c.mascot) ? '满适配' : '普通适配'}
            {c.fantasy ? '' : '（增益关闭）'}
          </p>
          <div className="between">
            <select
              aria-label="吉祥物"
              value={c.mascot}
              onChange={(e) => save({ ...c, mascot: +e.target.value })}
            >
              {mascots.map((m, i) => (
                <option value={i} key={i}>
                  {m}
                </option>
              ))}
            </select>
            <label>
              <input
                type="checkbox"
                checked={c.fantasy}
                onChange={() => save({ ...c, fantasy: !c.fantasy })}
              />{' '}
              幻想规则
            </label>
          </div>
        </div>
        <Archive c={c} />
      </section>
    </div>
  )
}
