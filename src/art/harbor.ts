import { random, type Team } from '../game/league.ts'
import { brush } from './pixel.ts'

export function harbor(c: CanvasRenderingContext2D, t: Team) {
  const { poly: p, rect: r, line: l, circle: o } = brush(c)
  const rng = random(153 + t.id * 31)
  const sky = c.createLinearGradient(0, 0, 0, 89)
  ;['#161946', '#413583', '#9058b2', '#e67694', '#ffaf76', '#ffdd93'].forEach((color, i) =>
    sky.addColorStop(i / 5, color),
  )
  c.fillStyle = sky
  c.fillRect(0, 0, 260, 125)
  for (let i = 0; i < 105; i++) r(i % 4 ? '#b9aeef' : '#fffada', rng() * 260, rng() * 37)
  for (let i = 0; i < 42; i++) {
    const x = rng() * 280 - 15,
      y = 12 + rng() * 53
    const fill = y < 25 ? '#4e3e90' : y < 42 ? '#ac60a6' : '#f58b91'
    for (let j = 0; j < 8; j++) r(fill, x + rng() * 22, y + rng() * 4, rng() * 16 + 3, 1 + rng() * 2)
    r(y < 25 ? '#8162b6' : '#ffaaa2', x + 7, y + 6, 18)
  }
  o('#ffdb9a', 80, 59, 16)
  o('#fff1bd', 80, 59, 14)
  r('#ffab93', 66, 55, 16)
  r('#ffc28c', 78, 61, 25, 2)
  for (let layer = 0; layer < 3; layer++) {
    for (let x = -5; x < 260; ) {
      const w = 4 + Math.floor(rng() * (7 + layer * 4))
      const y = Math.round(75 - rng() * 24 + layer * 5 - (17 * Math.abs(x - 102)) / 160)
      const color = ['#ad5983', '#583c79', '#292652'][layer]
      r(color, x, y, w, 90 - y)
      if (rng() < 0.7) r(color, x + 2, y - 3, w - 4, 4)
      if (rng() < 0.45) r(color, x + 2, y - 8, 1, 9)
      if (layer > 0) {
        r(layer === 2 ? '#7b4c80' : '#c06893', x + (x < 80 ? w - 1 : 0), y, 1, 85 - y)
        for (let k = x + 2; k < x + w - 1; k += 3)
          for (let j = y + 3; j < 88; j += 3)
            if (rng() < 0.48)
              r(['#ff9896', '#8e7dc5', '#fad3a1'][Math.floor(rng() * 3)], k, j, 1 + rng())
      }
      x += w + 1
    }
  }
  const ink = '#10132e'
  function tower(x: number, y: number) {
    r('#34245a', x, y, 12, 84 - y)
    r('#443066', x + 2, y - 5, 8, 6)
    r('#352052', x + 5, y - 16, 1, 12)
    r('#ff91ae', x + 5, y - 16, 1, 2)
    for (let j = y + 2; j < 80; j += 3) {
      r('#9773c9', x + 2, j, 3)
      r('#644688', x + 6, j, 4)
      if (rng() < 0.45) r('#ffc597', x + 7, j, 2)
    }
    r('#fc86ac', x, y, 1, 84 - y)
  }
  tower(109, 38)
  tower(217, 29)
  tower(8, 39)
  r('#272147', 0, 87, 260, 36)
  for (let i = 0; i < 245; i++)
    r(i % 2 ? '#603a68' : '#975071', rng() * 260, 88 + rng() * 28, rng() * 12 + 1)
  l('#b87189', 2, 102, 257, 102)
  l('#d18485', 80, 90, 0, 113, 2)
  l('#a45c82', 221, 91, 256, 114, 2)
  c.globalAlpha = 0.38
  for (let x = -30; x < 270; x += 7) {
    l(ink, x, 70, x + 17, 87)
    l(ink, x, 87, x + 17, 70)
  }
  c.globalAlpha = 1
  r(ink, 0, 69, 260, 1)
  r(ink, 0, 86, 260, 2)
  for (let x = 2; x < 260; x += 27) r(ink, x, 67, 2, 21)
  // Backboard, rim and net on the far baseline.
  r(ink, 33, 47, 3, 46)
  l(ink, 33, 63, 41, 53, 2)
  p(ink, 18, 32, 47, 36, 47, 55, 18, 53)
  p('#63547c', 20, 35, 45, 38, 45, 53, 20, 51)
  l('#efafb5', 20, 34, 45, 37)
  r('#fff0cb', 29, 43, 1, 8)
  r('#fff0cb', 39, 44, 1, 7)
  l('#fff0cb', 29, 43, 39, 44)
  for (let i = 0; i < 5; i++) {
    l('#f8c6b6', 29 + i * 3, 52, 32 + i * 2, 60)
    l('#c4899a', 29 + i * 3, 52, 39 - i * 2, 60)
  }
  r('#ec593f', 27, 50, 17, 2)
  r('#ffa66b', 28, 50, 15)
  // Rear portrait, jersey and ball
  c.save()
  c.translate(163, 6)
  const deep = '#101229',
    shadow = '#50293f',
    skin = '#ae5041',
    light = '#ea8152',
    rim = '#ffc27b'
  const a = t.color,
    b = t.shade
  p(
    deep,
    -51,
    120,
    -49,
    88,
    -44,
    67,
    -40,
    57,
    -19,
    48,
    -12,
    43,
    -12,
    30,
    12,
    30,
    12,
    45,
    39,
    56,
    46,
    68,
    50,
    89,
    56,
    121,
  )
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    p(shadow, 9, 42, 18, 49, 37, 57, 43, 67, 49, 92, 48, 105, 32, 113, 26, 68)
    p(skin, 25, 54, 37, 58, 42, 68, 42, 76, 38, 73, 43, 83, 39, 102, 33, 87, 32, 65)
    p(light, 30, 56, 38, 59, 42, 69, 37, 64, 32, 63)
    p(rim, 25, 53, 37, 57, 41, 65, 36, 60)
    p(light, 42, 75, 47, 89, 45, 104, 44, 87)
    p(shadow, 37, 67, 41, 70, 40, 74, 36, 77, 39, 73)
    c.restore()
  }
  p(shadow, -11, 28, 11, 28, 11, 46, 19, 51, 2, 59, -17, 50, -10, 44)
  p(skin, -10, 33, -6, 43, -1, 47, 11, 44, 15, 49, 2, 54, -15, 49, -10, 43)
  p(
    deep,
    -35,
    57,
    -16,
    47,
    -10,
    51,
    0,
    53,
    10,
    51,
    16,
    47,
    34,
    55,
    30,
    72,
    26,
    83,
    31,
    114,
    -30,
    114,
    -26,
    84,
    -31,
    74,
  )
  p(
    a,
    -32,
    56,
    -17,
    48,
    -9,
    53,
    0,
    54,
    9,
    53,
    17,
    48,
    32,
    55,
    29,
    76,
    26,
    82,
    30,
    115,
    -30,
    115,
    -26,
    82,
    -30,
    74,
  )
  p(b, 22, 52, 32, 56, 28, 76, 25, 83, 29, 113, 14, 113, 20, 94, 17, 80, 23, 65)
  p(b, -31, 55, -25, 53, -21, 74, -16, 86, -21, 81, -18, 98, -9, 102, -26, 112, -26, 80)
  for (const s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    l(deep, 28, 55, 25, 72, 2)
    l(deep, 25, 72, 22, 80, 2)
    l(deep, 22, 80, 25, 110, 2)
    l('#fff1ca', 18, 50, 29, 55)
    l(deep, 2, 57, 11, 55)
    l(deep, 11, 55, 18, 50)
    c.restore()
  }
  // Stitched nameplate and block numbers.
  const glyph: Record<string, string[]> = {
    Y: ['101', '101', '010', '010', '010'],
    B: ['110', '101', '110', '101', '110'],
    A: ['010', '101', '111', '101', '101'],
  }
  ;[...'YBA'].forEach((ch, i) =>
    glyph[ch].forEach((row, y) =>
      [...row].forEach((px, x) => {
        if (px === '1') r(deep, -8 + i * 6 + x, 61 + y, 1)
      }),
    ),
  )
  const digits: Record<string, string[]> = {
    '0': ['111', '101', '101', '101', '111'],
    '1': ['010', '110', '010', '010', '111'],
    '2': ['111', '001', '111', '100', '111'],
    '3': ['111', '001', '111', '001', '111'],
    '4': ['101', '101', '111', '001', '001'],
    '5': ['111', '100', '111', '001', '111'],
    '6': ['111', '100', '111', '101', '111'],
    '7': ['111', '001', '001', '010', '010'],
    '8': ['111', '101', '111', '101', '111'],
    '9': ['111', '101', '111', '001', '111'],
  }
  const number = t.code ? '03' : String(t.players[2].number)
  ;[...number].forEach((ch, i) =>
    digits[ch].forEach((row, y) =>
      [...row].forEach((px, x) => {
        if (px === '1') r(deep, -number.length * 9 + 2 + i * 18 + x * 5, 70 + y * 6, 5, 6)
      }),
    ),
  )
  p(deep, -16, 12, -11, 7, 12, 7, 17, 15, 14, 31, 10, 40, 3, 43, -10, 40, -15, 30)
  r(skin, -16, 26, 4, 8)
  r(shadow, 13, 26, 4, 8)
  r(rim, -16, 26, 1, 5)
  r('#281d37', -13, 24, 27, 10)
  r(deep, -11, 26, 23, 6)
  for (let i = 0; i < 62; i++) {
    const x = Math.round(rng() * 28 - 14)
    const y = Math.round(6 + rng() * 14 + Math.abs(x) * 0.38)
    o(deep, x, y, 3 + Math.floor(rng() * 3))
  }
  for (let i = 0; i < 36; i++) r('#352449', rng() * 29 - 15, 7 + rng() * 13, 2 + rng() * 2, 1 + rng())
  r('#653756', -15, 9, 3, 2)
  r('#87455e', -18, 13, 2, 3)
  l(light, -14, 33, -10, 39)
  l(rim, -9, 42, -13, 46)
  o(deep, 43, 98, 20)
  o('#a03528', 43, 98, 18)
  o('#f4672d', 40, 95, 15)
  l('#ffb252', 30, 87, 37, 82, 2)
  l(deep, 39, 81, 49, 114, 2)
  l(deep, 25, 102, 60, 91, 2)
  l(deep, 29, 87, 36, 95, 2)
  l(deep, 36, 95, 37, 105, 2)
  l(deep, 37, 105, 34, 113, 2)
  l(deep, 52, 83, 49, 92, 2)
  l(deep, 49, 92, 53, 102, 2)
  l(deep, 53, 102, 58, 106, 2)
  c.restore()
}
