import { random, type Team } from '../game/league.ts'
import type { Event, Input } from '../game/match.ts'
import { brush } from './pixel.ts'
import { badge } from './badges.ts'
const mix = (x: number, y: number, t: number) => x + (y - x) * t
function smooth(x: number) {
  const f = Math.min(1, Math.max(0, x))
  return f * f * (3 - 2 * f)
}
const wood = new WeakMap<Team, HTMLCanvasElement>()
function flooring(team: Team) {
  const cached = wood.get(team)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = 360
  canvas.height = 206
  const c = canvas.getContext('2d')!,
    { rect: r } = brush(c),
    rng = random(54)
  const dark = '#15132a',
    white = '#fff5d6'
  r('#df995a', 0, 33, 360, 173)
  for (let y = 33; y < 206; y += 4) {
    for (let x = -rng() * 32; x < 360; x += 32)
      r(['#e3a466', '#d89457', '#efb071'][Math.floor(rng() * 3)], x, y, 31, 3)
  }
  // Club paint continues beyond the baselines, with a strip of parquet around the playing area.
  r(team.shade, 0, 33, 360, 6)
  r(team.shade, 0, 200, 360, 6)
  r(team.shade, 0, 38, 9, 162)
  r(team.shade, 351, 38, 9, 162)
  for (let step = 0; step < 5; step++) {
    r(team.color, 15 + 6 * step, 35, 3, 2)
    r(team.color, 340 - 6 * step, 35, 3, 2)
    r(team.color, 15 + 6 * step, 202, 3, 2)
    r(team.color, 340 - 6 * step, 202, 3, 2)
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
  c.fillStyle = team.shade
  c.font = 'italic bold 9px monospace'
  c.textAlign = 'center'
  c.fillText('YBA • ' + (team.code ?? 'S' + String(team.id + 1).padStart(2, '0')), 180, 157)
  const logo = document.createElement('canvas')
  logo.width = logo.height = 36
  badge(logo.getContext('2d')!, team)
  c.globalAlpha = 0.84
  c.drawImage(logo, 162, 101)
  c.globalAlpha = 1
  for (const side of [0, 1]) {
    c.save()
    if (side) {
      c.translate(360, 0)
      c.scale(-1, 1)
    }
    r(team.shade, 11, 94, 59, 50)
    r(white, 11, 94, 60, 1)
    r(white, 11, 144, 60, 1)
    r(white, 70, 94, 1, 50)
    c.globalAlpha = 0.16
    r(team.color, 11, 96, 56, 47)
    c.globalAlpha = 1
    for (let marker = 0; marker < 4; marker++) {
      r(white, 23 + marker * 10, 91, 2, 3)
      r(white, 23 + marker * 10, 145, 2, 3)
    }
    ring(23, 119, 12, -Math.PI / 2, Math.PI / 2)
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

  wood.set(team, canvas)
  return canvas
}
function location(e: Event, s: number, i: number) {
  const id = e.units[s][i],
    offense = s === e.side
  const active = id === (offense ? e.shooter : e.guard)
  const lane = (e.lane - 0.5) * 1.9
  let [x, y] = [
    [129, 119],
    [90, 58],
    [87, 174],
    [58, 79],
    [52, 152],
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
    x = Math.max(14, x - 13)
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
  r(home.shade, 0, 26, 360, 7)
  for (let x = 0; x < 360; x += 8) r(home.color, x + t * 8, 28, 5, 2)
  r(dark, 123, 3, 114, 27)
  r(home.color, 123, 3, 114)
  r('#060918', 126, 6, 108, 20)
  c.font = 'bold 10px monospace'
  c.textAlign = 'center'
  c.fillStyle = scored ? home.color : white
  const score = t >= 0.82 ? e.score : (previous?.score ?? [0, 0])
  c.fillText(
    scored
      ? '★  +' + e.value + '  ★'
      : score[0] + '   ' + (e.q > 4 ? 'OT' : 'Q' + e.q) + '   ' + score[1],
    180,
    19,
  )
  c.drawImage(flooring(home), 0, 0)
  const markers =
    clubs.some((id) => teams[id].code) ||
    rosters.some((unit) => unit.some((p) => p.uid.startsWith('nba')))
  for (const side of [0, 1]) {
    const team = teams[clubs[side]]
    r(team.shade, side * 180, 206, 180, 4)
    let j = 0
    rosters[side].forEach((p, id) => {
      if (e.units[side].includes(id)) return
      const x = side === 0 ? 28 + j * 19 : 330 - j * 19,
        y = 220 + (scored && side === e.side ? Math.round(Math.sin(t * 48 + j) * 4) : 0)
      if (markers) {
        r(team.shade, x - 5, y - 1, 16, 15)
        r(team.color, x - 5, y - 1, 16, 2)
        c.fillStyle = white
        c.font = 'bold 8px monospace'
        c.fillText(String(p.number), x + 3, y + 11)
        j++
        return
      }
      r('#a86847', x, y, 6, 6)
      r(dark, x, y - 2, 6, 3)
      r(team.color, x - 2, y + 6, 10, 9)
      if (scored && side === e.side) {
        l('#d2885b', x - 6, y - 3, x - 3, y + 7, 2)
        l('#d2885b', x + 11, y - 3, x + 8, y + 7, 2)
      }
      c.fillStyle = dark
      c.font = 'bold 7px monospace'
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
  const hoop = e.side === 0 ? 338 : 22
  const moves: { x: number; y: number; s: number; id: number; jump: number }[] = []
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
      const move = smooth(t / (shooter ? 0.57 : 0.62))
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
        x,
        y,
        s,
        id,
        jump: leap + (rebounder ? Math.sin(Math.PI * smooth((t - 0.83) / 0.17)) * 6 : 0),
      })
    })
  // Keep the tactical markers legible when screeners and defenders converge.
  // Work only in render coordinates, never change the event or its outcome.
  for (let pass = 0; pass < 3; pass++)
    for (let i = 0; i < moves.length; i++)
      for (let j = i + 1; j < moves.length; j++) {
        const a = moves[i],
          b = moves[j]
        const dx = b.x - a.x,
          dy = b.y - a.y
        const distance = Math.hypot(dx, dy)
        if (distance >= 21) continue
        const offset = (21 - distance) / 2
        const x = distance ? (offset * dx) / distance : offset
        const y = distance ? (offset * dy) / distance : 0
        a.x = Math.max(12, Math.min(348, a.x - x))
        b.x = Math.max(12, Math.min(348, b.x + x))
        a.y = Math.max(54, Math.min(205, a.y - y))
        b.y = Math.max(54, Math.min(205, b.y + y))
      }
  moves.sort((a, b) => a.y - b.y)
  for (const { x, y, s, id, jump } of moves) {
    const team = teams[clubs[s]],
      player = rosters[s][id],
      skin = ['#efaa71', '#d78251', '#9d563a', '#713824'][player.skin]
    const shooter = id === e.shooter && e.side === s,
      guard = id === e.guard && e.side !== s
    const direction = s === 0 ? 1 : -1
    const gait = Math.round(Math.sin(t * 32 + id) * Math.max(0, 1 - t * 1.5) * 4)
    const uniform = s === 0 ? team.color : white
    c.save()
    c.translate(Math.round(x), Math.round(y))
    r('#ae6848', -7, 0, 15, 2)
    c.translate(0, -Math.round(jump))
    if (markers) {
      // Abstract tactical markers, independent of anyone's appearance.
      o(dark, 0, -11, 10)
      o(team.color, 0, -11, 9)
      if (s === 1) o(dark, 0, -11, 7)
      if (shooter) {
        r(dark, -5, -29, 11, 4)
        r('#d6ff58', -4, -28, 9, 2)
        r('#d6ff58', -2, -26, 5, 2)
      } else if (guard) {
        r(dark, -5, -26, 11, 4)
        r('#ff8247', -4, -25, 9, 2)
      }
      c.fillStyle = s === 0 ? dark : white
      c.font = 'bold 9px monospace'
      c.textAlign = 'center'
      c.fillText(String(player.number), 0, -8)
      c.restore()
      continue
    }
    for (const side of [-1, 1]) {
      const step = gait * side
      l(skin, side * 3, -7, side * 3 + step, -3, 2)
      r(dark, side * 3 + step - 1, -2, 4, 2)
      r(white, side * 3 + step - 1, -3, 4, 1)
      const arm = jump > 1 ? -22 : guard ? -14 : shooter ? -10 : -8 + step
      l(dark, side * 5, -14, side * (guard ? 9 : 6), arm, 3)
      l(skin, side * 5, -14, side * (guard ? 9 : 6), arm, 2)
    }
    r(dark, -5, -15, 11, 10)
    r(uniform, -4, -14, 9, 7)
    r(team.shade, -4, -8, 9, 2)
    if (team.kit === 1) r(team.shade, -4, -14, 9, 1)
    if (team.kit === 2) {
      r(team.shade, -4, -14, 1, 7)
      r(team.shade, 4, -14, 1, 7)
    }
    r(dark, -4, -22, 9, 8)
    r(skin, -3, -20, 7, 6)
    r(dark, -4, -22, 9, player.hair === 2 ? 1 : 3)
    if (player.hair === 1) {
      o(dark, -3, -22, 2)
      o(dark, 1, -23, 3)
      o(dark, 4, -22, 2)
    }
    r(dark, direction * 2, -18, 1, 2)
    c.font = 'bold 6px monospace'
    c.fillStyle = dark
    c.fillText(String(player.number), 1, -8)
    if (shooter) {
      r(dark, -3, -30, 7, 3)
      r('#d6ff58', -2, -30, 5, 2)
      r('#d6ff58', -1, -28, 3, 2)
    }
    c.restore()
  }
  const find = (s: number, id: number) => moves.find((m) => m.s === s && m.id === id)!
  const shooter = find(e.side, e.shooter),
    from = e.passer >= 0 ? find(e.side, e.passer) : shooter
  const strip = e.action === 'steal' || e.action === 'block'
  const guard = find(1 - e.side, e.guard)
  const target = strip
    ? { x: guard.x, y: guard.y - guard.jump - (e.action === 'block' ? 21 : 10) }
    : { x: hoop, y: 96 }
  const pass = smooth((t - 0.24) / 0.19),
    flight = smooth((t - 0.6) / 0.22)
  const bounce = t < 0.24 || (t > 0.43 && t < 0.54) ? Math.abs(Math.sin(t * 43)) * 9 : 0
  let x = mix(mix(from.x, shooter.x, pass) + (e.side ? -6 : 6), target.x, flight)
  let y =
    mix(
      mix(from.y, shooter.y, pass) - 12 - shooter.jump + bounce - 8 * smooth((t - 0.53) / 0.07),
      target.y,
      flight,
    ) -
    Math.sin(Math.PI * flight) * (strip ? 3 : e.value === 3 ? 41 : e.finish === '扣篮' ? 5 : 18)
  if (e.rebound >= 0 && t > 0.82) {
    const reb = find(e.retained ? e.side : 1 - e.side, e.rebound),
      u = smooth((t - 0.82) / 0.18)
    x = mix(x, reb.x, u)
    y = mix(y, reb.y - 15, u) - Math.sin(u * Math.PI) * 13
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
  o(dark, x, y, 4)
  o('#ff7626', x, y, 3)
  l('#832e17', x - 2, y - 2, x + 2, y + 2)
}
