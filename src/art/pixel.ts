export type Brush = ReturnType<typeof brush>
export function brush(c: CanvasRenderingContext2D) {
  function rect(color: string, x: number, y: number, w = 1, h = 1) {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function line(color: string, x: number, y: number, x2: number, y2: number, size = 1) {
    const n = Math.max(Math.abs(x2 - x), Math.abs(y2 - y), 1)
    for (let i = 0; i <= n; i++) rect(color, x + ((x2 - x) * i) / n, y + ((y2 - y) * i) / n, size, size)
  }
  // Scanlines keep slanted edges on the native pixel grid.
  function poly(color: string, ...coords: number[]) {
    const ys = coords.filter((_, i) => i % 2)
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const hits = []
      for (let i = 0; i < coords.length; i += 2) {
        const j = (i + 2) % coords.length
        const [a, b] = [coords[i + 1], coords[j + 1]]
        if (y >= Math.min(a, b) && y < Math.max(a, b))
          hits.push(coords[i] + ((coords[j] - coords[i]) * (y - a)) / (b - a))
      }
      hits.sort((a, b) => a - b)
      for (let i = 0; i < hits.length; i += 2)
        rect(color, Math.round(hits[i]), y, Math.round(hits[i + 1]) - Math.round(hits[i]))
    }
  }
  function circle(color: string, x: number, y: number, r: number) {
    for (let j = -r; j <= r; j++) {
      const dx = Math.round(Math.sqrt(r * r - j * j))
      rect(color, x - dx, y + j, dx * 2 + 1)
    }
  }
  return { rect, line, poly, circle }
}
