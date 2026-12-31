import type { Life } from './engine.ts'

// A photograph belongs to a log entry. Draws add entries without consuming a turn.
export type Plate =
  | 'tunnel'
  | 'ticket'
  | 'duel'
  | 'bus'
  | 'chalk'
  | 'crown'
  | 'swish'
  | 'miss'
  | 'cat'
  | 'shop'
  | 'shoes'
  | 'ring'
  | 'clock'
export const labels: Record<Plate, string> = {
  tunnel: '球员通道',
  ticket: '未来的门票',
  duel: '单挑时刻',
  bus: '末班车',
  chalk: '战术板',
  crown: '捧杯之夜',
  swish: '穿网而过',
  miss: '擦筐而出',
  cat: '大橘接球',
  shop: '第六把椅子',
  shoes: '宿敌签名鞋',
  ring: '冠军戒指',
  clock: '时间暂停',
}
const scenes: Partial<Record<string, Plate>> = {
  start: 'tunnel',
  radioDay: 'clock',
  shadow: 'duel',
  frequency: 'chalk',
  doublePay: 'shoes',
  blackout: 'tunnel',
  lastCall: 'clock',
  shadowEnd: 'duel',
  seat: 'bus',
  ticket: 'ticket',
  contract: 'cat',
  presscat: 'cat',
  board: 'chalk',
  lesson: 'chalk',
  chalk: 'chalk',
  rematch: 'duel',
  duel: 'duel',
  interrupt: 'clock',
  verdict: 'clock',
  deadline: 'ticket',
  kiosk: 'shop',
  back: 'shop',
  chair: 'shop',
}
export function sceneFor(s: Life): Plate | undefined {
  if (s.card.id === 'heir') return s.start.relic
  return scenes[s.card.id]
}
export function moment(s: Life, index: number): Plate | undefined {
  const line = s.log[index]
  const act = s.moves[index]
  if (!line || act === 'draw') return
  if (line.finish) {
    const f = line.finish
    if (f.champion) return 'crown'
    if (f.target === '大橘') return 'cat'
    return f.hit ? 'swish' : 'miss'
  }
  if (act !== 'left' && act !== 'right' && act !== 'special') return
  const scene = s.seen[(line.chapter??line.turn+1)-1]
  if (scene === 'start') return act === 'right' ? 'ticket' : act === 'left' ? 'duel' : 'tunnel'
  if (scene === 'heir') return s.start.relic
  if (
    scene === 'radioDay' ||
    scene === 'shadow' ||
    scene === 'lastCall' ||
    scene === 'shadowEnd' ||
    scene === 'seat' ||
    scene === 'lesson' ||
    scene === 'back' ||
    scene === 'interrupt' ||
    scene === 'deadline'
  )
    return scenes[scene]
  if (scene === 'contract' && act !== 'right') return 'cat'
}
export function album(s: Life) {
  return s.log.flatMap((line, i) => {
    const plate = moment(s, i)
    return plate ? [{ plate, line }] : []
  })
}
export function outcome(f: NonNullable<Life['log'][number]['finish']>) {
  const shot =
    f.play === 'dish'
      ? f.target + '接球'
      : f.play === 'long'
        ? '远投'
        : f.play === 'trick'
          ? '五外攻筐'
          : '冲筐'
  return (
    shot +
    (f.hit ? '命中' : '偏出') +
    (f.overtime ? ' · 加时' : '') +
    ' · ' +
    (f.score[0] > f.score[1] ? '胜' : '负')
  )
}
