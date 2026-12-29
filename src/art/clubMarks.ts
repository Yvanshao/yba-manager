import { brush } from './pixel.ts'

// Original 36×36 motifs. Key by club code so old saves and reordered leagues agree.
export function clubMark(c: CanvasRenderingContext2D, code: string, a: string) {
  const { poly: p, rect: r, line: l, circle: dot } = brush(c)
  const k = '#11172b',
    w = '#fff9df',
    g = '#ffca46',
    red = '#ef3759',
    blue = '#3750bf'
  function pair(draw: () => void) {
    draw()
    c.save()
    c.translate(36, 0)
    c.scale(-1, 1)
    draw()
    c.restore()
  }
  function spark(x: number, y: number, n: number, color = w) {
    p(
      color,
      x,
      y - n,
      x + 2,
      y - 2,
      x + n,
      y,
      x + 2,
      y + 2,
      x,
      y + n,
      x - 2,
      y + 2,
      x - n,
      y,
      x - 2,
      y - 2,
    )
  }
  function waves(color: string) {
    for (let i = 0; i < 3; i++) {
      const y = 24 + i * 4
      p(color, 2 + i * 4, y, 12, y + 1, 23, y - 1, 34 - i * 4, y, 23, y + 2, 12, y + 3)
    }
  }
  function peak(x: number, y: number, h: number, color: string) {
    p(color, x - h, y + h, x, y, x + h, y + h)
    p(w, x - 6, y + 6, x, y, x + 6, y + 6, x + 2, y + 5, x, y + 8, x - 2, y + 5)
  }
  switch (code) {
    case 'BOS': // Clover and lucky coin
      p(a, 16, 17, 20, 17, 20, 28, 15, 34, 10, 34, 16, 27)
      for (const [x, y] of [
        [18, 9],
        [10, 20],
        [26, 20],
      ]) {
        dot('#098a60', x, y, 8)
        dot(a, x - 1, y - 1, 7)
        r(w, x - 5, y - 4, 4, 2)
      }
      dot(k, 18, 17, 6)
      dot(g, 18, 17, 4)
      r(w, 16, 14, 2, 3)
      break
    case 'BKN': // Chain net
      dot(a, 18, 11, 10)
      l(k, 11, 5, 23, 16, 2)
      l(k, 24, 5, 13, 16, 2)
      r(k, 2, 12, 32, 8)
      pair(() => {
        l(a, 4, 16, 9, 31, 2)
        l(a, 4, 16, 19, 30, 2)
        l(a, 12, 16, 25, 29, 2)
      })
      r(w, 1, 13, 34, 4)
      r(a, 9, 30, 18, 2)
      break
    case 'NYK': // Midtown
      dot(blue, 18, 18, 16)
      r(a, 13, 13, 10, 18)
      r(a, 15, 8, 6, 6)
      r(w, 17, 1, 2, 12)
      pair(() => {
        r(a, 5, 17, 6, 10)
        r(w, 6, 13, 2, 5)
        for (let i = 0; i < 3; i++) r(k, 15, 16 + 4 * i, 2, 2)
        p(w, 1, 22, 18, 30, 18, 34, 4, 28)
      })
      break
    case 'PHI': // Cracked bell
      r(red, 12, 2, 12, 4)
      dot(g, 18, 29, 4)
      p(a, 3, 28, 8, 20, 10, 10, 15, 6, 21, 6, 26, 10, 28, 20, 33, 28)
      p(w, 10, 20, 12, 11, 17, 8, 14, 13, 13, 20)
      r(w, 3, 25, 30, 3)
      p(k, 17, 29, 21, 21, 18, 20, 23, 13, 22, 18, 25, 20, 21, 29)
      spark(5, 8, 4)
      spark(31, 8, 4)
      break
    case 'TOR': // Three talons tearing through ice
      dot('#9f2346', 18, 18, 15)
      for (let i = 0; i < 3; i++) {
        const x = 1 + i * 9,
          y = i === 1 ? 0 : 4
        p(k, x, 33, x + 4, 12 + y, x + 15, 2 + y, x + 9, 16 + y)
        p(a, x, 33, x + 6, 13 + y, x + 15, 2 + y, x + 10, 16 + y)
        l(w, x + 6, 13 + y, x + 14, 3 + y)
      }
      break
    case 'CHI': // Charging bull
      pair(() => {
        p(w, 1, 2, 6, 10, 15, 12, 12, 18, 4, 15, 1, 10)
        p(a, 1, 17, 11, 10, 18, 13, 18, 32, 12, 30, 8, 21)
        p(k, 6, 16, 17, 19, 16, 23, 11, 21)
        r(w, 12, 19, 3, 1)
      })
      r('#ab2047', 11, 24, 14, 6)
      r(k, 13, 26, 3, 2)
      r(k, 20, 26, 3, 2)
      r(g, 16, 29, 4, 4)
      break
    case 'CLE': // Broadsword
      dot('#96254f', 17, 19, 13)
      p(w, 9, 20, 26, 3, 34, 2, 33, 10, 16, 27)
      p(a, 13, 23, 34, 2, 33, 10, 16, 27)
      l(g, 3, 29, 12, 20, 4)
      l(k, 5, 15, 17, 27, 5)
      l(g, 4, 15, 17, 28, 3)
      spark(9, 7, 5)
      break
    case 'DET': // Engine block
      dot(red, 18, 25, 9)
      r(a, 15, 13, 6, 14)
      dot(k, 18, 26, 5)
      dot(w, 18, 26, 2)
      r(a, 6, 3, 24, 15)
      r(w, 6, 3, 24, 3)
      for (const y of [8, 12]) r(blue, 6, y, 24, 2)
      pair(() => {
        p(red, 1, 13, 10, 21, 2, 19)
        r(w, 2, 23, 5, 2)
      })
      break
    case 'IND': // Racing flag
      l(w, 9, 4, 3, 31, 3)
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 5; i++) {
          r((i + j) % 2 ? blue : a, 11 + 5 * i - j, 5 + 5 * j + (i === 2 ? 2 : 0), 5, 5)
        }
      r(a, 11, 28, 16, 2)
      r(w, 9, 32, 12, 1)
      break
    case 'MIL': // Antlers
      pair(() => {
        p(a, 2, 3, 7, 12, 11, 14, 9, 2, 14, 10, 15, 21, 5, 16, 2, 11)
        p(w, 3, 17, 12, 19, 18, 15, 18, 34, 14, 31, 11, 24)
        p(k, 10, 21, 17, 23, 16, 27)
        r(a, 14, 23, 2, 1)
      })
      r(k, 16, 29, 4, 2)
      break
    case 'ATL': // Diving hawk
      p(a, 1, 6, 21, 6, 32, 17, 26, 25, 10, 32, 14, 24, 3, 22, 12, 18)
      p(w, 3, 10, 18, 10, 29, 17, 18, 17)
      p(k, 12, 12, 30, 17, 22, 21)
      r(g, 21, 16, 4, 2)
      p(g, 27, 18, 34, 21, 32, 29, 30, 24, 21, 24)
      break
    case 'CHA': // Hornet
      pair(() => {
        p(a, 1, 5, 16, 13, 13, 23, 3, 16)
        p(w, 4, 9, 13, 14, 13, 17)
        p('#9764df', 4, 25, 11, 18, 16, 23)
        l(w, 12, 2, 17, 8, 2)
      })
      p(g, 11, 13, 25, 13, 24, 25, 18, 34, 12, 25)
      for (const y of [18, 24]) r(k, 12, y, 12, 3)
      dot(k, 18, 12, 7)
      r(a, 13, 11, 4, 3)
      r(a, 19, 11, 4, 3)
      break
    case 'MIA': // Tropical sunset
      dot(red, 18, 18, 15)
      r(k, 3, 20, 30, 2)
      r(k, 4, 25, 28, 2)
      r(k, 7, 30, 22, 2)
      p(w, 8, 32, 13, 10, 16, 10, 13, 32)
      p(
        '#61f4d9',
        1,
        14,
        5,
        7,
        12,
        7,
        8,
        1,
        15,
        3,
        17,
        7,
        24,
        4,
        31,
        7,
        21,
        10,
        26,
        17,
        15,
        12,
        6,
        18,
        9,
        11,
      )
      break
    case 'ORL': // Wand
      l(a, 3, 29, 19, 13, 4)
      l(w, 15, 17, 19, 13, 4)
      spark(24, 10, 10)
      spark(8, 9, 5, a)
      spark(25, 26, 6, '#ab90ff')
      break
    case 'WAS': // Monument
      dot(blue, 18, 19, 15)
      r(a, 3, 19, 30, 4)
      r(w, 6, 26, 24, 2)
      p(w, 13, 32, 15, 12, 18, 8, 21, 12, 23, 32)
      p('#becbdf', 18, 8, 21, 12, 23, 32, 18, 32)
      spark(8, 8, 4)
      spark(28, 8, 4)
      break
    case 'DEN': // Gold seam
      dot(a, 23, 11, 9)
      peak(12, 6, 11, '#4c78bb')
      peak(23, 11, 11, blue)
      p(g, 1, 27, 11, 18, 22, 22, 31, 16, 35, 25, 24, 33, 11, 33)
      p('#d3702b', 1, 27, 14, 26, 24, 33, 11, 33)
      spark(24, 25, 5)
      break
    case 'MIN': // Arctic wolf
      pair(() => {
        p('#6289c8', 2, 2, 13, 10, 18, 8, 18, 33, 9, 26, 2, 25, 5, 16)
        p(k, 5, 7, 11, 12, 6, 15)
        p(w, 3, 18, 13, 19, 18, 28, 18, 34, 12, 26, 5, 23, 10, 23)
        p(k, 5, 15, 16, 18, 17, 24, 12, 22)
        r(a, 11, 18, 4, 2)
      })
      spark(18, 10, 5, a)
      r(k, 15, 27, 6, 3)
      break
    case 'OKC': // Storm
      dot(a, 18, 10, 8)
      dot(a, 9, 14, 7)
      dot(a, 27, 14, 7)
      r(a, 8, 12, 20, 9)
      p(w, 4, 15, 8, 9, 11, 9, 16, 4, 21, 4, 12, 12, 8, 12)
      p(k, 14, 12, 27, 12, 22, 17, 28, 17, 9, 35, 13, 24, 6, 24)
      p('#ff9c42', 16, 13, 24, 13, 19, 19, 26, 19, 10, 35, 16, 22, 10, 22)
      break
    case 'POR': // Trail through evergreen forest
      for (const x of [8, 28]) {
        p(a, x, 4, x - 7, 17, x - 4, 17, x - 8, 25, x + 8, 25, x + 4, 17, x + 7, 17)
        r(a, x - 2, 22, 4, 6)
      }
      p(w, 2, 34, 18, 23, 14, 19, 20, 9, 18, 18, 24, 24, 14, 34)
      break
    case 'UTA': // Eighth notes over mountain skyline
      peak(11, 5, 11, a)
      peak(21, 1, 13, '#805acc')
      p(g, 12, 16, 31, 11, 31, 15, 12, 20)
      for (const x of [12, 27]) {
        const y = x === 12 ? 29 : 25
        r(g, x, y - 13, 4, 14)
        dot(g, x - 2, y, 4)
      }
      break
    case 'GSW': // Bay span
      dot(blue, 18, 18, 16)
      pair(() => {
        r(a, 8, 5, 4, 24)
        r(w, 8, 5, 1, 22)
        l(a, 1, 17, 9, 7, 2)
        l(a, 11, 8, 17, 14, 2)
        for (const x of [4, 14, 17]) r(a, x, 14, 1, 7)
      })
      r(a, 1, 20, 34, 3)
      r(w, 11, 25, 14, 1)
      r(a, 14, 29, 8, 2)
      break
    case 'LAC': // Racing yacht
      p(w, 4, 21, 22, 1, 18, 19)
      p(red, 24, 6, 32, 18, 22, 18)
      p(a, 1, 24, 34, 20, 27, 28, 8, 29)
      l(w, 8, 32, 27, 31)
      break
    case 'LAL': // Sunset on the lake
      dot(g, 18, 15, 13)
      p('#7841bd', 1, 22, 11, 10, 18, 16, 24, 9, 35, 22)
      p(a, 1, 22, 11, 10, 7, 19, 19, 17, 15, 22)
      spark(18, 9, 5)
      waves(a)
      r(g, 14, 25, 8, 2)
      r(g, 16, 29, 4, 2)
      break
    case 'PHX': // Solar flare
      for (let i = 0; i < 8; i++) {
        const u = (Math.PI * i) / 4
        const ray = (angle: number, radius: number) => [
          Math.round(18 + Math.cos(angle) * radius),
          Math.round(18 + Math.sin(angle) * radius),
        ]
        p(a, ...ray(u - 0.4, 9), ...ray(u + 0.2, 18), ...ray(u + 0.4, 9))
      }
      dot(red, 18, 18, 10)
      dot(g, 18, 18, 7)
      spark(16, 16, 5)
      break
    case 'SAC': // Jeweled crown
      pair(() => {
        p(a, 1, 8, 11, 16, 18, 4, 18, 26, 6, 26)
        p('#7243cb', 4, 15, 11, 20, 18, 12, 18, 24, 7, 24)
        dot(g, 3, 8, 2)
      })
      spark(18, 5, 4)
      spark(18, 19, 5, g)
      r(w, 6, 28, 24, 3)
      break
    case 'DAL': // Mustang in profile
      p(
        a,
        1,
        15,
        12,
        6,
        22,
        8,
        27,
        2,
        27,
        12,
        34,
        23,
        29,
        28,
        19,
        22,
        12,
        34,
        4,
        30,
        11,
        21,
        2,
        24,
        10,
        14,
      )
      p(w, 6, 13, 13, 8, 21, 9, 14, 11)
      p(k, 11, 18, 18, 12, 14, 22, 18, 20, 8, 31)
      p(k, 19, 12, 26, 16, 23, 18)
      r(k, 29, 22, 2, 2)
      break
    case 'HOU': // Booster
      pair(() => {
        p(a, 11, 15, 3, 23, 3, 31, 13, 26)
        p(w, 18, 1, 11, 11, 13, 25, 18, 25)
        r(red, 12, 18, 6, 4)
      })
      dot(k, 18, 12, 4)
      dot(a, 18, 12, 2)
      p(g, 14, 26, 22, 26, 18, 35)
      break
    case 'MEM': // Grizzly tracks
      for (const [x, y] of [
        [5, 14],
        [13, 9],
        [23, 9],
        [31, 14],
      ]) {
        p(w, x - 2, y - 3, x, y - 8, x + 2, y - 3)
        dot(a, x, y, 4)
      }
      dot(a, 18, 22, 8)
      dot(a, 11, 26, 6)
      dot(a, 25, 26, 6)
      p(blue, 9, 22, 18, 26, 27, 22, 23, 30, 13, 30)
      break
    case 'NOP': // Pelican and golden bill
      pair(() => {
        p(a, 1, 7, 14, 15, 16, 31, 5, 22, 12, 22, 3, 17, 10, 17)
        p(w, 18, 2, 11, 8, 12, 16, 18, 24)
        p(k, 11, 8, 17, 11, 16, 14, 13, 12)
      })
      p('#fc8741', 12, 17, 18, 12, 24, 17, 18, 34)
      p(g, 12, 17, 18, 12, 18, 34)
      break
    case 'SAS': // Spur wheel
      pair(() => {
        p(a, 2, 3, 8, 3, 8, 12, 18, 17, 18, 24, 6, 18, 2, 13)
        r(w, 3, 3, 2, 9)
      })
      p(
        a,
        18,
        13,
        21,
        20,
        29,
        19,
        24,
        25,
        28,
        32,
        20,
        30,
        18,
        35,
        15,
        30,
        8,
        32,
        12,
        25,
        7,
        19,
        15,
        20,
      )
      dot(k, 18, 24, 5)
      dot(w, 18, 24, 2)
      break
    default:
      return false
  }
  return true
}
