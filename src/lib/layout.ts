import type { Book } from '../types'

export const CARD_W = 150
export const CARD_H = 214

export type Positions = Record<string, { x: number; y: number }>

/**
 * Deterministik, kuvvet-yönelimli (Fruchterman–Reingold) yerleşim.
 * Çıktı: her kartın sol-üst köşesinin dünya koordinatı.
 */
export function computeLayout(book: Book): Positions {
  const ids = book.characters.map((c) => c.id)
  const n = ids.length
  const index = new Map(ids.map((id, i) => [id, i]))
  const k = 270 // ideal kenar uzunluğu

  // Benzersiz çiftler (aynı ikili arasındaki çoklu ilişkiler tek yay sayılır)
  const pairs = new Set<string>()
  const edges: [number, number][] = []
  for (const r of book.relations) {
    const a = index.get(r.from)
    const b = index.get(r.to)
    if (a === undefined || b === undefined || a === b) continue
    const key = a < b ? `${a}-${b}` : `${b}-${a}`
    if (pairs.has(key)) continue
    pairs.add(key)
    edges.push([a, b])
  }

  const R = Math.max(300, (n * 210) / (2 * Math.PI))
  const x = ids.map((_, i) => Math.cos((2 * Math.PI * i) / n) * R)
  const y = ids.map((_, i) => Math.sin((2 * Math.PI * i) / n) * R * 0.75)

  const ITER = 700
  for (let it = 0; it < ITER; it++) {
    const temp = 60 * (1 - it / ITER) + 1
    const dx = new Array(n).fill(0)
    const dy = new Array(n).fill(0)

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let ddx = x[i] - x[j]
        let ddy = y[i] - y[j]
        let d = Math.hypot(ddx, ddy)
        if (d < 0.01) {
          ddx = 0.1
          ddy = 0.1
          d = 0.14
        }
        const f = (k * k) / d
        dx[i] += (ddx / d) * f
        dy[i] += (ddy / d) * f
        dx[j] -= (ddx / d) * f
        dy[j] -= (ddy / d) * f
      }
    }

    for (const [a, b] of edges) {
      const ddx = x[a] - x[b]
      const ddy = y[a] - y[b]
      const d = Math.hypot(ddx, ddy) || 0.01
      const f = (d * d) / k
      dx[a] -= (ddx / d) * f
      dy[a] -= (ddy / d) * f
      dx[b] += (ddx / d) * f
      dy[b] += (ddy / d) * f
    }

    for (let i = 0; i < n; i++) {
      // merkeze hafif çekim (ekranı yataya yay)
      dx[i] -= x[i] * 0.03
      dy[i] -= y[i] * 0.03
      const d = Math.hypot(dx[i], dy[i]) || 0.01
      const step = Math.min(d, temp)
      x[i] += (dx[i] / d) * step
      y[i] += (dy[i] / d) * step
    }
  }

  // Ekrana uyması için yatayda genişlet (hedef en/boy oranı ~1.7)
  const w = Math.max(...x) - Math.min(...x) || 1
  const h = Math.max(...y) - Math.min(...y) || 1
  const sx = Math.max(1, (1.7 * h) / w)
  const sy = Math.max(1, w / (1.7 * h))
  for (let i = 0; i < n; i++) {
    x[i] *= sx * 1.15
    y[i] *= sy * 1.05
  }

  // Çakışmaları çöz
  const GAP_X = 90
  const GAP_Y = 70
  for (let pass = 0; pass < 120; pass++) {
    let moved = false
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const ox = CARD_W + GAP_X - Math.abs(x[i] - x[j])
        const oy = CARD_H + GAP_Y - Math.abs(y[i] - y[j])
        if (ox > 0 && oy > 0) {
          moved = true
          if (ox / (CARD_W + GAP_X) < oy / (CARD_H + GAP_Y)) {
            const s = x[i] < x[j] ? -1 : 1
            x[i] += (s * ox) / 2
            x[j] -= (s * ox) / 2
          } else {
            const s = y[i] < y[j] ? -1 : 1
            y[i] += (s * oy) / 2
            y[j] -= (s * oy) / 2
          }
        }
      }
    }
    if (!moved) break
  }

  const minX = Math.min(...x)
  const minY = Math.min(...y)
  const out: Positions = {}
  ids.forEach((id, i) => {
    out[id] = { x: Math.round(x[i] - minX + 80), y: Math.round(y[i] - minY + 80) }
  })
  return out
}
