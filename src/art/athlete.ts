import type { Team } from '../game/league.ts'
import { brush } from './pixel.ts'

const ink = '#17182b',
  light = '#fffef3'

// A three-column jersey font avoids browser font fallback and fractional strokes.
const digits = [
  ['111', '101', '101', '101', '111'],
  ['010', '110', '010', '010', '111'],
  ['111', '001', '111', '100', '111'],
  ['111', '001', '111', '001', '111'],
  ['101', '101', '111', '001', '001'],
  ['111', '100', '111', '001', '111'],
  ['111', '100', '111', '101', '111'],
  ['111', '001', '010', '010', '010'],
  ['111', '101', '111', '101', '111'],
  ['111', '101', '111', '001', '111'],
]
function jerseyNumber(c: CanvasRenderingContext2D, number: number) {
  const label = String(number)
  const { a, e, f } = c.getTransform()
  const pixel = Math.round(2.5 * a)
  const x = Math.round(e - ((label.length * 4 - 1) * pixel) / 2)
  const y = Math.round(f - 28 * a - 2.5 * pixel)
  c.save()
  c.resetTransform()
  for (let i = 0; i < label.length; i++) {
    digits[Number(label[i])].forEach((bits, row) => {
      for (let col = 0; col < 3; col++)
        if (bits[col] === '1') c.fillRect(x + (i * 4 + col) * pixel, y + row * pixel, pixel, pixel)
    })
  }
  c.restore()
}

// Pose in half-court pixels. The uniform carries the tactical number. No portraits
// or real-player appearance data are used by the animation.
type Pose = {
  home: boolean
  number: number
  stride: number
  jump: number
  defense: boolean
  contest: boolean
  release: number
  handle: number
  screen: boolean
  skin: string
  hair: number
}
export function athlete(c: CanvasRenderingContext2D, team: Team, pose: Pose) {
  const { rect: r, line: l, circle: o } = brush(c)
  const { home, number, stride, jump, defense, contest, release, handle, screen, skin, hair } = pose
  const facing = home ? 1 : -1
  const fabric = home ? ink : light
  const trim = home ? team.color : team.shade
  const step = Math.round(8 * stride)
  const crouch = Math.round((defense ? 4 : 1) + Math.abs(stride) * 2 - Math.min(1, jump) * 3)
  c.save()
  c.scale(0.5, 0.5)
  // Legs, ankle tape, soles. A tucked trailing foot and opposing knee lead the run.
  for (const side of [-1, 1]) {
    const bend = side * step
    const knee = side * (defense ? 10 : 6) + bend
    const foot = side * (defense ? 13 : 7) + bend - facing * Math.abs(step) * 0.4
    const lift = Math.round(Math.max(0, -bend * facing) + Math.min(jump, 5))
    const kneeY = -11 - Math.round(Math.max(0, bend * facing) * 0.6)
    for (const [color, weight] of [
      [ink, 8],
      [skin, 5],
    ] as const) {
      const d = Math.floor(weight / 2)
      l(color, side * 5 - d, -18 + crouch - d, knee - d, kneeY - d, weight)
      l(color, knee - d, kneeY - d, foot - d, -5 - lift - d, weight)
    }
    r(ink, foot - 4, -9 - lift, 8, 8)
    r(light, foot - 3, -9 - lift, 6, 5)
    r(ink, foot - 6 + facing * 2, -5 - lift, 12, 5)
    r(trim, foot - 4 + facing * 2, -4 - lift, 9, 2)
    r(light, foot - 5 + facing * 2, -2 - lift, 10, 1)
  }
  c.translate(Math.round(stride * 1.6), crouch)
  for (const side of [-1, 1]) {
    const forward = side === facing
    let elbow = 14,
      elbowY = -27 + side * step * 0.4,
      hand = 14,
      handY = -21 + side * step
    if (defense) {
      elbow = 15
      elbowY = -30
      hand = contest ? 20 : 18
      handY = contest ? -40 : -33
    }
    if (screen) {
      hand = 6
      handY = -31
    }
    if (handle >= 0 && forward) {
      hand = 18
      handY = -28 + handle * 12
      elbowY = -27
    }
    const raise = Math.max(release, jump > 1 && handle < 0 ? Math.min(1, jump / 5) : 0)
    if (raise > 0) {
      elbowY += (-43 - elbowY) * raise
      handY += (-61 - handY) * raise
      hand += ((forward ? 13 : 9) - hand) * raise
    }
    for (const [color, width] of [
      [ink, 8],
      [skin, 5],
    ] as const) {
      const d = Math.floor(width / 2)
      l(color, side * 9 - d, -35 - d, side * elbow - d, elbowY - d, width)
      l(color, side * elbow - d, elbowY - d, side * hand - d, handY - d, width)
    }
    r(skin, side * hand - 2, handY - 3, 5, 6)
    if (forward) r(trim, side * hand - 3, handY + (handY < elbowY ? 3 : -5), 6, 2)
  }
  // Shorts and contrasting side panels
  r(ink, -12, -23, 24, 9)
  r(fabric, -10, -22, 20, 7)
  r(trim, -11, -18, 22, 2)
  r(ink, -1, -18, 2, 5)
  r(ink, -12, -39, 24, 20)
  r(fabric, -10, -38, 20, 17)
  r(trim, -10, -38, 20, 3)
  r(trim, -11, -35, 1, 13)
  r(trim, 10, -35, 1, 13)
  r(skin, -4, -41, 8, 6)
  r(trim, -9, -21, 18, 2)
  c.fillStyle = home ? light : ink
  jerseyNumber(c, number)
  // Block-cut head, ears, hairline and rim light
  c.translate(facing * 2, 0)
  r(ink, -9, -55, 18, 14)
  r(ink, -7, -43, 14, 4)
  r(ink, -10, -49, 20, 5)
  r(skin, -7, -52, 14, 9)
  r(skin, -5, -45, 11, 4)
  r(skin, -9, -48, 18, 3)
  r('#49263855', facing > 0 ? -7 : 4, -51, 3, 8)
  r(ink, -8, -57, 16, 6)
  r(ink, facing > 0 ? -9 : 6, -52, 3, 6)
  if (hair === 1) {
    for (const i of [-6, 0, 6]) o(ink, i, -55, 4)
  } else if (hair === 2) r(trim, -8, -53, 16, 2)
  r('#ffffff42', -6, -56, 8, 1)
  r(ink, facing * 4, -48, 2, 3)
  r(ink, -facing, -48, 2, 3)
  c.restore()
}
