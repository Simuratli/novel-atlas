import { memo } from 'react'
import type { Lang, Relation } from '../types'
import { CARD_H, CARD_W, type Positions } from '../lib/layout'
import { RELATION_COLOR, RELATION_TYPES } from '../lib/relations'

interface Props {
  relations: Relation[]
  positions: Positions
  active: string | null
  /** Etiket boyutu (dünya birimi); yakınlaştırmaya göre ayarlanır ki ekranda okunur kalsın */
  labelSize: number
  lang: Lang
}

type Pt = { x: number; y: number }

const HW = CARD_W / 2
const HH = CARD_H / 2

/** Kart merkezinden `toward` yönüne giden ışının kart kenarını kestiği nokta (+ boşluk). */
function clip(center: Pt, toward: Pt, pad: number): Pt {
  const dx = toward.x - center.x
  const dy = toward.y - center.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const t = Math.min(ux ? HW / Math.abs(ux) : Infinity, uy ? HH / Math.abs(uy) : Infinity)
  return { x: center.x + ux * (t + pad), y: center.y + uy * (t + pad) }
}

export const EdgeLayer = memo(function EdgeLayer({ relations, positions, active, labelSize, lang }: Props) {
  // Aynı ikili arasındaki ilişkileri gruplayıp eğri ofsetleri ver
  const groups = new Map<string, Relation[]>()
  for (const r of relations) {
    const key = r.from < r.to ? `${r.from}|${r.to}` : `${r.to}|${r.from}`
    const g = groups.get(key)
    if (g) g.push(r)
    else groups.set(key, [r])
  }

  const edges = relations.map((r) => {
    const key = r.from < r.to ? `${r.from}|${r.to}` : `${r.to}|${r.from}`
    const group = groups.get(key)!
    const i = group.indexOf(r)
    const offset = (i - (group.length - 1) / 2) * 56
    const canon = r.from < r.to ? 1 : -1

    const pa = positions[r.from]
    const pb = positions[r.to]
    const a = { x: pa.x + HW, y: pa.y + HH }
    const b = { x: pb.x + HW, y: pb.y + HH }
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy) || 1
    const nx = (-dy / len) * canon
    const ny = (dx / len) * canon
    const c = { x: (a.x + b.x) / 2 + nx * offset * 2, y: (a.y + b.y) / 2 + ny * offset * 2 }
    const s = clip(a, c, 4)
    const e = clip(b, c, 10)
    const mid = { x: 0.25 * s.x + 0.5 * c.x + 0.25 * e.x, y: 0.25 * s.y + 0.5 * c.y + 0.25 * e.y }

    const touches = active !== null && (r.from === active || r.to === active)
    const state = active === null ? 'idle' : touches ? 'hot' : 'dim'
    return { r, key: `${r.from}-${r.to}-${r.label.en}`, d: `M${s.x},${s.y} Q${c.x},${c.y} ${e.x},${e.y}`, mid, state }
  })

  // Vurgulu kenarlar en üstte çizilsin
  edges.sort((p, q) => (p.state === 'hot' ? 1 : 0) - (q.state === 'hot' ? 1 : 0))

  return (
    <svg className="edge-layer" width="1" height="1" aria-hidden="true">
      <defs>
        {RELATION_TYPES.map((t) => (
          <marker
            key={t.id}
            id={`arrow-${t.id}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 L3,5 z" fill={t.color} />
          </marker>
        ))}
      </defs>
      {edges.map(({ r, key, d, mid, state }) => {
        const color = RELATION_COLOR[r.type]
        return (
          <g key={key} className={`edge edge-${state}${r.spoiler ? ' edge-spoiler' : ''}`}>
            <path d={d} stroke={color} markerEnd={`url(#arrow-${r.type})`} />
            <text x={mid.x} y={mid.y} fill={color} fontSize={state === 'hot' ? labelSize * 1.1 : labelSize}>
              {r.label[lang]}
            </text>
          </g>
        )
      })}
    </svg>
  )
})
