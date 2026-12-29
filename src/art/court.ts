import { random, type Team } from '../game/league.ts'
import type { Event, Input } from '../game/match.ts'
import { brush } from './pixel.ts'
import { athlete } from './athlete.ts'
import { badge } from './badges.ts'
const mix = (x: number, y: number, t: number) => x + (y - x) * t
function smooth(x: number) {
  const f = Math.min(1, Math.max(0, x))
  return f * f * (3 - 2 * f)
}
// All motion uses a 360 × 240 logical court. Render lines, lettering and the
// animated layer at the same higher resolution, caching the parquet per team.
export const density = 3
const wood = new WeakMap<Team, HTMLCanvasElement>()
function flooring(team: Team) {
  const cached = wood.get(team)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = 360 * density
  canvas.height = 206 * density
  const c = canvas.getContext('2d')!
  c.scale(density, density)
  const { rect: r } = brush(c),
    rng = random(54)
  const ink = '#171c30',
    white = '#fffbea'
  r(ink, 0, 33, 360, 173)
  r(team.shade, 2, 34, 356, 171)
  r(team.color, 2, 35, 356, 1)
  r(team.color, 2, 203, 356, 1)
  c.save()
  c.beginPath()
  c.rect(10, 40, 340, 159)
  c.clip()
  for (let y = 40; y < 200; y += 4) {
    for (let x = -rng() * 30; x < 350; x += 31) {
      r(['#e9b477', '#e7ae70', '#efba80', '#e5ad72', '#ecb375'][Math.floor(rng() * 5)], x, y, 31, 4)
      c.fillStyle = '#89503119'
      c.fillRect(x, y, 31, 0.32)
      c.fillRect(x, y, 0.32, 4)
      c.fillStyle = '#fffaca38'
      c.fillRect(x + 2, y + 1 + rng() * 2, 8 + rng() * 14, 0.3)
    }
  }
  // Taller windows reflected in the varnish
  for (let i = 0; i < 6; i++) {
    c.fillStyle = '#fff6cf12'
    c.beginPath()
    c.moveTo(45 + i * 62, 40)
    c.lineTo(77 + i * 62, 40)
    c.lineTo(14 + i * 62, 200)
    c.lineTo(-18 + i * 62, 200)
    c.fill()
  }
  c.restore()
  const circle = (x: number, y: number, radius: number, half = false) => {
    c.beginPath()
    c.arc(x, y, radius, -Math.PI / 2, half ? Math.PI / 2 : 1.5 * Math.PI)
    c.stroke()
  }
  c.strokeStyle = white
  c.lineWidth = 1
  c.strokeRect(10, 40, 340, 159)
  c.fillStyle = white
  c.fillRect(179.5, 40, 1, 159)
  c.fillStyle = ink
  c.beginPath()
  c.arc(180, 119, 24, 0, 2 * Math.PI)
  c.fill()
  circle(180, 119, 24)
  c.strokeStyle = team.color
  circle(180, 119, 21)
  const logo = document.createElement('canvas')
  logo.width = logo.height = 36
  badge(logo.getContext('2d')!, team)
  c.imageSmoothingEnabled = false
  c.drawImage(logo, 162, 101)
  c.fillStyle = ink
  c.textAlign = 'center'
  c.font = '900 italic 7px Arial'
  c.fillText('YBA   /   ' + (team.code ?? 'S' + String(team.id + 1).padStart(2, '0')), 180, 155)
  for (const side of [0, 1]) {
    c.save()
    if (side) {
      c.translate(360, 0)
      c.scale(-1, 1)
    }
    c.strokeStyle = white
    r(team.shade, 11, 95, 59, 48)
    r('#11152d40', 11, 95, 14, 48)
    c.strokeRect(10, 94, 60, 50)
    for (let j = 0; j < 4; j++) {
      r(white, 23 + j * 10, 91, 1, 3)
      r(white, 23 + j * 10, 144, 1, 3)
    }
    circle(23, 119, 12, true)
    circle(70, 119, 20, true)
    c.setLineDash([4, 3])
    c.beginPath()
    c.arc(70, 119, 20, Math.PI / 2, Math.PI * 1.5)
    c.stroke()
    c.setLineDash([])
    circle(23, 119, 70, true)
    r(white, 10, 49, 13)
    r(white, 10, 189, 13)
    // Backboard, upright, rim and woven net
    r(ink, 2, 95, 8, 31)
    r('#939fbe', 4, 98, 3, 22)
    r(ink, 8, 80, 6, 34)
    r('#eef6ff', 9, 81, 4, 32)
    r('#7892a6', 10, 83, 2, 28)
    r(ink, 13, 95, 5, 4)
    c.lineWidth = 0.7
    for (let j = 0; j < 5; j++) {
      for (const offset of [-1, 1]) {
        c.beginPath()
        c.moveTo(17 + 3 * j, 97)
        c.lineTo(19 + 2 * j + offset * 2, 108)
        c.stroke()
      }
    }
    r(white, 18, 107, 10)
    r('#842616', 16, 95, 14, 4)
    r('#ff5826', 16, 95, 14, 2)
    c.restore()
  }
  wood.set(team, canvas)
  return canvas
}
function location(e: Event, s: number, i: number) {
  const id = e.units[s][i],
    offense = s === e.side
  const active = id === (offense ? e.shooter : e.guard)
  const lane = (e.lane - 0.5) * 1.7
  let [x, y] = [
    [135, 119],
    [105, 69],
    [105, 177],
    [51, 82],
    [53, 158],
  ][i]
  if (active) {
    const radius = e.value === 3 ? 84 : e.finish === '扣篮' ? 10 : 23
    x = 22 + Math.cos(lane) * radius
    y = 119 + Math.sin(lane) * radius
  } else if (e.screen >= 0 && offense && id === e.screen) {
    x = 92
    y = 116 + lane * 46
  } else {
    y += Math.sin(e.lane * 6 + i) * 10
    x += Math.cos(e.lane * 8 + i) * 10
  }
  if (!offense) {
    x = Math.max(18, x - 20)
    y += 8
  }
  if (e.side === 0) x = 360 - x
  return { x, y }
}
export function court(
  c: CanvasRenderingContext2D,
  input: Input,
  e: Event,
  t: number,
  teams: Team[],
  previous?: Event,
) {
  c.save()
  c.setTransform(density, 0, 0, density, 0, 0)
  const { rect: r, line: l, circle: o } = brush(c),
    rng = random(54)
  const { clubs } = input,
    home = teams[clubs[0]],
    away = teams[clubs[1]]
  const rosters = input.rosters ?? [home.players, away.players],
    dark = '#141530',
    white = '#fff8db'
  const scored = e.action === 'score' && t >= 0.82
  const crowd = scored && e.side === 0
  r('#11132a', 0, 0, 360, 240)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 45; i++) {
      const x = i * 8 + (j % 2) * 3,
        y = 3 + j * 6 + Math.round((crowd ? 3 : 1) * Math.sin(t * 16 + i * 2 + j))
      const tone = ['#d4845b', '#93533e', '#ffc396'][Math.floor(rng() * 3)]
      r(tone, x, y, 4, 4)
      r(dark, x, y, 4, 1)
      r(rng() > 0.5 ? home.color : '#65538e', x - 1, y + 4, 6, 4)
      if (crowd) {
        r(tone, x - 2, y - 1, 1, 6)
        r(tone, x + 5, y - 2, 1, 6)
      }
    }
  r('#0b0c2873', 0, 0, 360, 26)
  r(home.shade, 0, 26, 360, 7)
  for (let x = 0; x < 360; x += 8) r(home.color, x + t * 8, 28, 5, 2)
  r(dark, 123, 3, 114, 27)
  r(home.color, 123, 3, 114)
  r('#060918', 126, 6, 108, 20)
  c.textAlign = 'center'
  const score = t >= 0.82 ? e.score : (previous?.score ?? [0, 0])
  c.font = '900 12px Arial, sans-serif'
  for (const side of [0, 1]) {
    const x = side ? 214 : 146
    c.fillStyle = scored && side === e.side ? '#d5ff51' : white
    c.fillText(String(score[side]), x, 21)
    r(side ? away.color : home.color, x - 10, 24, 20, 1)
  }
  c.font = 'bold 9px Arial, sans-serif'
  c.fillStyle = scored ? '#d5ff51' : '#aabad1'
  c.fillText(scored ? '+' + e.value : e.q > 4 ? 'OT' : 'Q' + e.q, 180, 19)
  c.drawImage(flooring(home), 0, 0, 360, 206)
  for (const side of [0, 1]) {
    const team = teams[clubs[side]]
    r(team.shade, side * 180, 206, 180, 4)
    let j = 0
    rosters[side].forEach((p, id) => {
      if (e.units[side].includes(id)) return
      const x = side === 0 ? 28 + j * 19 : 330 - j * 19,
        y = 220 + (scored && side === e.side ? Math.round(Math.sin(t * 48 + j) * 4) : 0)
      r('#323857', x - 4, 225, 14, 13)
      r('#101224', x - 3, 226, 12, 10)
      r(['#dd9069', '#975b41', '#ffc28c'][j % 3], x, y, 6, 6)
      r('#080e18', x, y - 2, 6, 3)
      r('#100e19', x + 1, y + 2, 1, 1)
      r('#100e19', x + 4, y + 2, 1, 1)
      r(side ? white : '#17182b', x - 2, y + 6, 10, 9)
      r(team.color, x - 3, y + 6, 1, 9)
      r(team.color, x + 8, y + 6, 1, 9)
      if (scored && side === e.side) {
        l('#d2885b', x - 6, y - 3, x - 3, y + 7, 2)
        l('#d2885b', x + 11, y - 3, x + 8, y + 7, 2)
      }
      c.fillStyle = side ? dark : white
      c.font = '900 7px Arial'
      c.fillText(String(p.number), x + 3, y + 13)
      j++
    })
  }
  // A home mascot dances between the benches.
  c.save()
  c.translate(180, 224 + Math.round(Math.sin(t * 13) * 3))
  o(home.shade, 0, 0, 10)
  o(home.color, 0, -1, 8)
  r(home.color, -9, -11, 5, 5)
  r(home.color, 5, -11, 5, 5)
  r(dark, -5, -4, 3, 4)
  r(dark, 3, -4, 3, 4)
  r(white, -3, 3, 7, 2)
  const charm = input.mascot ?? home.id % 5
  if (charm === 0) r('#ff5b86', -8, -5, 16, 2)
  if (charm === 1) {
    r('#ceeaff', -10, -7, 20, 4)
    r('#ceeaff', -2, -10, 4, 5)
  }
  if (charm === 2) {
    l('#ff782c', -5, -8, 0, -16, 3)
    l('#ffda62', 0, -16, 4, -9, 3)
  }
  if (charm === 3) {
    o(white, -6, -9, 3)
    o(white, 6, -9, 3)
  }
  if (charm === 4) {
    r('#a4feff', -12, -3, 4, 8)
    r('#a4feff', 8, -3, 4, 8)
  }
  l(home.shade, -8, 3, -15, -4 + Math.sin(t * 16) * 5, 3)
  l(home.shade, 7, 3, 14, -4 + Math.sin(t * 16) * 5, 3)
  c.restore()
  const hoop = e.side === 0 ? 337 : 23
  const moves: { x: number; y: number; s: number; id: number; jump: number; stride: number }[] = []
  for (const [s, unit] of e.units.entries())
    unit.forEach((id, i) => {
      const point = location(e, s, i)
      const former = previous?.units[s].indexOf(id) ?? -1
      const prior =
        previous && previous.q === e.q
          ? former >= 0
            ? location(previous, s, former)
            : { x: s ? 275 : 85, y: 207 }
          : { x: 180 + (s ? 1 : -1) * (10 + i * 8), y: 55 + i * 30 }
      const attack = s === e.side,
        shooter = attack && id === e.shooter,
        guard = !attack && id === e.guard
      const rebounder = s === (e.retained ? e.side : 1 - e.side) && id === e.rebound
      const move = smooth(t / (shooter ? 0.53 : 0.62))
      const run = Math.sin(move * Math.PI)
      const x =
        mix(prior.x, point.x, move) +
        run * (Math.sin(i * 3 + t * 5) * 9 + (s ? 1 : -1) * (i % 2 ? 15 : 23))
      const y = mix(prior.y, point.y, move) + run * Math.cos(i * 4 + s * 3) * 13
      const leap =
        (shooter || guard) && e.action !== 'steal'
          ? Math.sin(Math.PI * smooth((t - 0.46) / 0.32)) *
            (shooter && e.finish === '扣篮' ? 16 : guard && e.action === 'block' ? 13 : 8)
          : 0
      moves.push({
        x: Math.max(16, Math.min(344, x)),
        y: Math.max(65, Math.min(197, y)),
        stride: Math.sin(t * 39 + i * 2 + s) * Math.min(1, run * 2),
        s,
        id,
        jump: leap + (rebounder ? Math.sin(Math.PI * smooth((t - 0.83) / 0.17)) * 6 : 0),
      })
    })
  // Foot positions stay in simulation space. Separate close bodies in the view only.
  for (let pass = 0; pass < 5; pass++)
    for (let i = 0; i < moves.length; i++)
      for (let j = i + 1; j < moves.length; j++) {
        const a = moves[i],
          b = moves[j]
        const dx = b.x - a.x,
          dy = (b.y - a.y) * 0.68
        const distance = Math.hypot(dx, dy)
        if (distance >= 20) continue
        const offset = (20 - distance) / 2
        const x = distance ? (offset * dx) / distance : offset
        const y = distance ? (offset * dy) / distance : 0
        a.x = Math.max(16, Math.min(344, a.x - x))
        b.x = Math.max(16, Math.min(344, b.x + x))
        a.y = Math.max(65, Math.min(197, a.y - y))
        b.y = Math.max(65, Math.min(197, b.y + y))
      }
  const pass = smooth((t - 0.24) / 0.19),
    flight = smooth((t - 0.6) / 0.22)
  const bounce = t < 0.24 || (t > 0.43 && t < 0.54) ? Math.abs(Math.sin(t * 43)) * 11 : 0
  const release = smooth((t - 0.5) / 0.1) * (1 - smooth((t - 0.65) / 0.14))
  moves.sort((a, b) => a.y - b.y)
  for (const { x, y, s, id, jump, stride } of moves) {
    const team = teams[clubs[s]],
      player = rosters[s][id]
    const offense = e.side === s,
      shooter = offense && id === e.shooter
    const guard = !offense && id === e.guard
    const handler = offense && id === (e.passer >= 0 && t < 0.33 ? e.passer : e.shooter) && t < 0.6
    c.save()
    c.translate(Math.round(x * density) / density, Math.round(y * density) / density)
    c.fillStyle = '#24122a45'
    c.beginPath()
    c.ellipse(0, 0, 10, 2.6, 0, 0, 2 * Math.PI)
    c.fill()
    if (handler || (shooter && t >= 0.6)) {
      c.strokeStyle = '#10271d'
      c.lineWidth = 2.5
      c.beginPath()
      c.ellipse(0, 0, 11, 3.4, 0, 0, 2 * Math.PI)
      c.stroke()
      c.strokeStyle = '#d5ff51'
      c.lineWidth = 1.5
      c.stroke()
    }
    c.translate(0, -jump)
    // Generic models are assigned by lineup slot, never by the real player's identity.
    const model = (e.units[s].indexOf(id) + s * 2) % 5
    athlete(c, team, {
      home: s === 0,
      number: player.number,
      stride,
      jump,
      defense: !offense,
      contest: guard,
      release: shooter && e.action !== 'steal' ? release : 0,
      handle: handler ? bounce / 11 : -1,
      screen: offense && id === e.screen,
      skin: player.uid.startsWith('nba')
        ? ['#cf8556', '#f1b285', '#a75f43', '#86432c', '#d48459'][model]
        : ['#efaa71', '#d78251', '#9d563a', '#713824'][player.skin],
      hair: player.uid.startsWith('nba') ? [0, 2, 1, 0, 2][model] : player.hair,
    })
    if (handler || (shooter && t >= 0.6)) {
      r(dark, -5, -39, 10, 4)
      r(dark, -3, -35, 6, 2)
      r('#d6ff58', -4, -38, 8, 2)
      r('#d6ff58', -2, -36, 4, 2)
    }
    c.restore()
  }
  const find = (s: number, id: number) => moves.find((m) => m.s === s && m.id === id)!
  const shooter = find(e.side, e.shooter),
    from = e.passer >= 0 ? find(e.side, e.passer) : shooter
  const strip = e.action === 'steal' || e.action === 'block'
  const guard = find(1 - e.side, e.guard)
  const target = strip
    ? { x: guard.x, y: guard.y - guard.jump - (e.action === 'block' ? 30 : 16) }
    : { x: hoop, y: 96 }
  let x = mix(mix(from.x, shooter.x, pass) + (e.side ? -9 : 9), target.x, flight)
  let y =
    mix(
      mix(from.y, shooter.y, pass) -
        15 -
        (t < 0.6 ? shooter.jump : e.finish === '扣篮' ? 16 : 8) +
        bounce -
        (e.action === 'steal' ? 0 : 16 * smooth((t - 0.5) / 0.1)),
      target.y,
      flight,
    ) -
    Math.sin(Math.PI * flight) * (strip ? 3 : e.value === 3 ? 41 : e.finish === '扣篮' ? 5 : 18)
  if (e.rebound >= 0 && t > 0.82) {
    const reb = find(e.retained ? e.side : 1 - e.side, e.rebound),
      u = smooth((t - 0.82) / 0.18)
    x = mix(x, reb.x, u)
    y = mix(y, reb.y - reb.jump - 16, u) - Math.sin(u * Math.PI) * 13
  }
  if (e.action === 'score' && t >= 0.82) {
    const pop = smooth((t - 0.82) / 0.18)
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3
      const dx = Math.cos(angle) * (11 + 10 * pop)
      const dy = Math.sin(angle) * (11 + 10 * pop)
      l(i % 2 === 0 ? white : '#fff578', hoop + dx, 96 + dy, hoop + dx * 1.2, 96 + dy * 1.2)
    }
    y += smooth((t - 0.82) / 0.18) * 23
    for (let j = 0; j < 5; j++)
      l(white, hoop - 6 + j * 3, 98, hoop - 4 + j * 2 + Math.sin(t * 56) * 2, 109)
    c.fillStyle = white
    c.font = 'bold 12px monospace'
    c.fillText('+' + e.value, hoop, 73 - 40 * (t - 0.82))
  }
  c.translate(x, y)
  c.scale(0.5, 0.5)
  o('#391e24', 0, 0, 9)
  o('#ff691e', 0, 0, 7)
  o('#ff9b29', -1, -1, 6)
  c.rotate(t * 12)
  l('#732616', -7, 0, 7, 0, 2)
  l('#732616', 0, -7, 0, 7, 2)
  r(white, -4, -4, 2, 2)
  c.restore()
}
