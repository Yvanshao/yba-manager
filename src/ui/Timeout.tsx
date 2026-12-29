import { useState } from 'react'
import { offenses, defenses, tempos, swap } from '../game/league.ts'
import type { Event, Input, Order, Side } from '../game/match.ts'
import type { Career } from '../game/season.ts'
import { Modal } from './Common.tsx'
export function Timeout({
  c,
  input,
  event,
  side,
  at,
  close,
  order,
}: {
  c: Career
  input: Input
  event: Event
  side: Side
  at: number
  order: (o: Order) => void
  close: () => void
}) {
  const player = c.hero >= 0
  const previous = input.orders?.filter((o) => o.plan).at(-1)?.plan ?? input.plans[side]
  const [plan, set] = useState(previous)
  const [picked, pick] = useState(-1)
  const names = c.league[c.team].players
  const manual = plan.lineup !== previous.lineup
  function submit(o: Order) {
    order(o)
    close()
  }
  return (
    <Modal title={player ? '关键选择' : '临场指挥'} close={close}>
      {player ? (
        <>
          <p>每节一次。本人下一次在场进攻时执行。选择适合自己能力的方式。</p>
          {(['drive', 'shoot', 'dish'] as const).map((choice, i) => (
            <button key={i} className="slot" onClick={() => submit({ at, choice, actor: c.hero, side })}>
              {['持球突破', '外线出手', '分球助攻'][i]}
              <span className="lime">{names[c.hero][(['inside', 'three', 'pass'] as const)[i]]}</span>
            </button>
          ))}
        </>
      ) : (
        <>
          <p>从下一回合开始生效，仅用于本场。交换轮换位置后将前五人固定至该节结束。</p>
          <div className="fields">
            {(
              [
                ['offense', '进攻', offenses],
                ['defense', '防守', defenses],
                ['tempo', '节奏', tempos],
              ] as const
            ).map(([k, v, opts]) => (
              <label key={k}>
                {v}
                <select value={plan[k]} onChange={(e) => set({ ...plan, [k]: +e.target.value })}>
                  {opts.map((o, i) => (
                    <option key={i} value={i}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <p>依次选两人交换 · 亮点为当前场上球员</p>
          <div className="five">
            {plan.lineup.map((id, i) => (
              <button
                key={i}
                aria-pressed={i === picked}
                onClick={() => {
                  if (picked === -1) pick(i)
                  else {
                    set(swap(plan, picked, i))
                    pick(-1)
                  }
                }}
              >
                <small>
                  {event.units[side].includes(id) ? '● ' : ''}
                  {names[id].pos}
                </small>
                {names[id].name}
              </button>
            ))}
          </div>
          <button className="primary" onClick={() => submit({ at, side, plan, manual })}>
            执行并继续
          </button>
        </>
      )}
    </Modal>
  )
}
