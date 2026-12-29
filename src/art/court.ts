import { teams, random } from '../game/league.ts'
import type { Event, Pair } from '../game/match.ts'
import { brush } from './pixel.ts'

export function court(c: CanvasRenderingContext2D, clubs: Pair, e: Event, progress: number) {
  const { rect: r, line: l, circle: o } = brush(c),
    rng = random(54)
  const dark = '#171527',
    white = '#fff2cb'
  r('#171c31', 0, 0, 360, 206)
  for (let j = 0; j < 3; j++)
    for (let x = 2; x < 360; x += 8) {
      const y = 2 + j * 7
      r(['#cf805a', '#784533', '#ffbd84'][Math.floor(rng() * 3)], x, y, 4, 4)
      r(rng() > 0.5 ? teams[clubs[j % 2]].shade : '#454065', x - 1, y + 4, 6, 3)
    }
  r('#252040', 0, 23, 360, 10)
  for (let x = 0; x < 360; x += 12) r(teams[clubs[x < 180 ? 0 : 1]].color, x, 25, 10, 2)
  r('#df995a', 0, 33, 360, 173)
  for (let y = 33; y < 206; y += 4) {
    for (let x = -rng() * 32; x < 360; x += 32)
      r(['#e3a466', '#d89457', '#efb071'][Math.floor(rng() * 3)], x, y, 31, 3)
  }
  for (const [x, y, w, h] of [
    [10, 40, 340, 1],
    [10, 198, 340, 1],
    [10, 40, 1, 158],
    [349, 40, 1, 158],
    [179, 40, 1, 158],
  ])
    r(white, x, y, w, h)
  function ring(x: number, y: number, rad: number, start = 0, end = 2 * Math.PI) {
    for (let n = start; n <= end; n += 0.009) r(white, x + rad * Math.cos(n), y + rad * Math.sin(n))
  }
  ring(180, 119, 24)
  c.fillStyle = '#a75a39'
  c.font = 'bold 13px monospace'
  c.fillText('YBA', 169, 123)
  for (const side of [0, 1]) {
    c.save()
    if (side) {
      c.translate(360, 0)
      c.scale(-1, 1)
    }
    r('#994d38', 11, 94, 59, 50)
    r(white, 11, 94, 60, 1)
    r(white, 11, 144, 60, 1)
    r(white, 70, 94, 1, 50)
    ring(70, 119, 20)
    ring(23, 119, 70, -Math.PI / 2, Math.PI / 2)
    r(white, 11, 49, 12)
    r(white, 11, 189, 12)
    r(dark, 5, 92, 4, 34)
    r('#dfefff', 9, 82, 5, 31)
    r('#5a6182', 10, 84, 3, 27)
    r('#f1f6ff', 18, 99, 8, 9)
    r('#f04725', 14, 96, 15, 3)
    c.restore()
  }
  const poses = [
    [121, 119],
    [88, 60],
    [89, 179],
    [54, 79],
    [47, 148],
  ]
  const moves: { x: number; y: number; s: number; id: number }[] = []
  const t = Math.min(1, progress * 1.7)
  const lane = (e.lane - 0.5) * 1.8
  const hoop = e.side === 0 ? 338 : 22
  for (const [s, unit] of e.units.entries())
    unit.forEach((id, i) => {
      const offense = s === e.side
      let [x, y] = poses[i]
      const shooting = unit[i] === (offense ? e.shooter : e.guard)
      if (shooting) {
        const radius = e.value === 3 ? 83 : 29
        x = 22 + Math.cos(lane) * radius
        y = 119 + Math.sin(lane) * radius
      }
      if (!offense) {
        x -= 13
        y += 7
      }
      x += (1 - t) * (offense ? 86 : 57)
      y += Math.sin(t * 3 + i) * 4
      if (e.side === 0) x = 360 - x
      moves.push({ x, y, s, id })
    })
  moves.sort((a, b) => a.y - b.y)
  for (const { x, y, s, id } of moves) {
    const team = teams[clubs[s]],
      skin = ['#c57446', '#ffbc88', '#8a4834'][id % 3]
    const jump =
      id === e.shooter && s === e.side && e.action !== 'steal'
        ? Math.max(0, Math.sin((progress - 0.46) * 9)) * 5
        : 0
    const step = progress < 0.6 ? Math.round(Math.sin(progress * 30)) : 0
    c.save()
    c.translate(Math.round(x), Math.round(y))
    r('#ad673f', -6, 0, 13, 2)
    c.translate(0, -Math.round(jump))
    r(dark, -4, -7, 3, 7)
    r(dark, 2, -7, 3, 7)
    r('#fff9e4', -5 - step, -2, 5, 2)
    r('#fff9e4', 1 + step, -2, 5, 2)
    r(dark, -5, -15, 11, 10)
    r(s === 0 ? team.color : white, -4, -14, 9, 7)
    r(team.shade, -4, -8, 9, 2)
    if (s === 1) {
      r(team.color, -4, -14, 1, 7)
      r(team.color, 4, -14, 1, 7)
    }
    r(skin, -6, -14, 2, 6)
    r(skin, 5, -14, 2, 6)
    r(dark, -4, -22, 9, 8)
    r(skin, -3, -20, 7, 6)
    r(dark, -4, -22, 9, 3)
    r(dark, e.side === s ? 1 : -2, -18, 1, 2)
    c.font = 'bold 6px monospace'
    c.fillStyle = dark
    const num = String(team.players[id].number)
    c.fillText(num, num.length === 2 ? -3 : -1, -8)
    if (id === e.shooter && s === e.side) {
      r(dark, -3, -28, 7, 2)
      r('#d6ff58', -2, -28, 5, 2)
      r('#d6ff58', -1, -26, 3, 2)
    }
    c.restore()
  }
  const find = (s: number, id: number) => moves.find((m) => m.s === s && m.id === id)!
  const shooter = find(e.side, e.shooter)
  const from = e.passer >= 0 ? find(e.side, e.passer) : shooter
  const strip = e.action === 'steal' || e.action === 'block'
  const target = strip ? find(1 - e.side, e.guard) : { x: hoop, y: 108 }
  const pass = Math.min(1, progress * 2.8),
    flight = Math.min(1, Math.max(0, (progress - 0.55) * 2.9))
  const mix = (x: number, y: number, f: number) => x * (1 - f) + y * f
  let x = mix(mix(from.x, shooter.x, pass), target.x, flight)
  let y =
    mix(mix(from.y, shooter.y, pass), target.y, flight) -
    12 -
    Math.sin(Math.PI * flight) * (strip ? 6 : 43)
  if (e.rebound >= 0 && progress > 0.89) {
    const reb = find(e.retained ? e.side : 1 - e.side, e.rebound)
    x = mix(x, reb.x, (progress - 0.89) / 0.11)
    y = mix(y, reb.y - 11, (progress - 0.89) / 0.11)
  }
  o(dark, x, y, 4)
  o('#ff7626', x, y, 3)
  l('#832e17', x - 2, y - 2, x + 2, y + 2)
}
