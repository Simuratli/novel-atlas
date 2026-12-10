import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { Book, RelationType } from '../types'
import { useLang } from '../i18n'
import { CARD_H, CARD_W, computeLayout, type Positions } from '../lib/layout'
import { RELATION_TYPES } from '../lib/relations'
import { searchCharacters } from '../lib/text'
import { CharacterCard } from './CharacterCard'
import { EdgeLayer } from './EdgeLayer'
import { LangSwitch } from './LangSwitch'
import { SidePanel } from './SidePanel'

type View = { x: number; y: number; k: number }
type Pt = { x: number; y: number }
type Gesture =
  | { mode: 'card'; id: string; sx: number; sy: number; ox: number; oy: number; moved: boolean }
  | { mode: 'pan'; sx: number; sy: number; ox: number; oy: number; moved: boolean }
  | { mode: 'pinch'; dist: number; k: number; wx: number; wy: number }

const MIN_K = 0.2
const MAX_K = 2.5
const DRAG_THRESHOLD = 4
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const storageKey = (id: string) => `roman-atlasi:pos:${id}`

function loadPositions(book: Book): Positions | null {
  try {
    const raw = localStorage.getItem(storageKey(book.id))
    if (!raw) return null
    const p = JSON.parse(raw) as Positions
    return book.characters.every((c) => p[c.id]) ? p : null
  } catch {
    return null
  }
}

function savePositions(id: string, p: Positions | null) {
  try {
    if (p) localStorage.setItem(storageKey(id), JSON.stringify(p))
    else localStorage.removeItem(storageKey(id))
  } catch {
    /* depolama yoksa sessizce geç */
  }
}

export function BookBoard({ book, initialSelected = null }: { book: Book; initialSelected?: string | null }) {
  const { lang, t } = useLang()
  const [pos, setPos] = useState<Positions>(() => loadPositions(book) ?? computeLayout(book))
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 })
  const [smooth, setSmooth] = useState(false)
  const [selected, setSelected] = useState<string | null>(() =>
    initialSelected && book.characters.some((c) => c.id === initialSelected) ? initialSelected : null,
  )
  const [hovered, setHovered] = useState<string | null>(null)
  const [types, setTypes] = useState<Set<RelationType>>(() => new Set(RELATION_TYPES.map((r) => r.id)))
  const [spoilers, setSpoilers] = useState(false)
  const [query, setQuery] = useState('')
  const [dragging, setDragging] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const pointers = useRef(new Map<number, Pt>())
  const viewRef = useRef(view)
  viewRef.current = view
  const posRef = useRef(pos)
  posRef.current = pos

  const byId = useMemo(() => new Map(book.characters.map((c) => [c.id, c])), [book])
  const visible = useMemo(
    () => book.relations.filter((r) => types.has(r.type) && (spoilers || !r.spoiler)),
    [book, types, spoilers],
  )
  const active = dragging ? selected : (hovered ?? selected)
  const related = useMemo(() => {
    if (!active) return null
    const s = new Set<string>()
    for (const r of visible) {
      if (r.from === active) s.add(r.to)
      if (r.to === active) s.add(r.from)
    }
    return s
  }, [active, visible])

  const hiddenSpoilers = useMemo(
    () =>
      spoilers || !selected
        ? 0
        : book.relations.filter((r) => r.spoiler && types.has(r.type) && (r.from === selected || r.to === selected))
            .length,
    [book, spoilers, selected, types],
  )

  const hits = useMemo(() => searchCharacters(book.characters, query), [book, query])

  // Etiketler ekranda ~12px kalsın; yuvarlayarak oklar her zoom adımında yeniden çizilmesin
  const labelSize = Math.round(clamp(12 / view.k, 12, 26))

  /* ---------- görünüm ---------- */

  const fit = useCallback((p: Positions, animate: boolean) => {
    const el = containerRef.current
    if (!el) return
    const xs = Object.values(p)
    const minX = Math.min(...xs.map((q) => q.x))
    const minY = Math.min(...xs.map((q) => q.y))
    const maxX = Math.max(...xs.map((q) => q.x)) + CARD_W
    const maxY = Math.max(...xs.map((q) => q.y)) + CARD_H
    const { width, height } = el.getBoundingClientRect()
    const k = clamp(Math.min(width / (maxX - minX + 80), height / (maxY - minY + 80)), MIN_K, 1.1)
    setSmooth(animate)
    setView({ k, x: width / 2 - ((minX + maxX) / 2) * k, y: height / 2 - ((minY + maxY) / 2) * k })
  }, [])

  useLayoutEffect(() => {
    fit(posRef.current, false)
  }, [fit])

  const centerOn = useCallback((id: string) => {
    const el = containerRef.current
    const p = posRef.current[id]
    if (!el || !p) return
    const { width, height } = el.getBoundingClientRect()
    const k = Math.max(viewRef.current.k, 0.85)
    setSmooth(true)
    setView({ k, x: width / 2 - (p.x + CARD_W / 2) * k, y: height / 2 - (p.y + CARD_H / 2) * k })
  }, [])

  const zoomAt = useCallback((mx: number, my: number, factor: number, animate = false) => {
    setSmooth(animate)
    setView((v) => {
      const k = clamp(v.k * factor, MIN_K, MAX_K)
      const f = k / v.k
      return { k, x: mx - (mx - v.x) * f, y: my - (my - v.y) * f }
    })
  }, [])

  const panBy = useCallback((dx: number, dy: number, animate = false) => {
    setSmooth(animate)
    setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }))
  }, [])

  const zoomButton = (factor: number) => {
    const el = containerRef.current
    if (!el) return
    const { width, height } = el.getBoundingClientRect()
    zoomAt(width / 2, height / 2, factor, true)
  }

  // Tekerlek / touchpad:
  //  • Ctrl/⌘ + tekerlek ya da touchpad'de iki parmak sıkıştırma → yakınlaş
  //  • Shift + tekerlek → yatay kaydır
  //  • touchpad'de iki parmak kaydırma (küçük/yatay delta) → kaydır
  //  • fare tekerleği çentiği (büyük dikey delta) → imlecin olduğu yere yakınlaş
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1
      const dx = e.deltaX * unit
      const dy = e.deltaY * unit
      const rect = el.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      if (e.ctrlKey || e.metaKey) zoomAt(mx, my, Math.exp(-dy * 0.01))
      else if (e.shiftKey) panBy(-(dx || dy), 0)
      else if (dx !== 0 || Math.abs(dy) < 40) panBy(-dx, -dy)
      else zoomAt(mx, my, Math.exp(-dy * 0.0015))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomAt, panBy])

  // Klavye: Esc seçimi kaldırır, oklar kaydırır, + / - yakınlaştırır
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      const step = e.shiftKey ? 240 : 80
      if (e.key === 'Escape') setSelected(null)
      else if (e.key === 'ArrowLeft') panBy(step, 0, true)
      else if (e.key === 'ArrowRight') panBy(-step, 0, true)
      else if (e.key === 'ArrowUp') panBy(0, step, true)
      else if (e.key === 'ArrowDown') panBy(0, -step, true)
      else if (e.key === '+' || e.key === '=') zoomButton(1.2)
      else if (e.key === '-') zoomButton(1 / 1.2)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /* ---------- işaretçi hareketleri (fare, kalem, dokunmatik) ---------- */

  const localPoint = (p: Pt): Pt => {
    const rect = containerRef.current!.getBoundingClientRect()
    return { x: p.x - rect.left, y: p.y - rect.top }
  }

  const startPan = (p: Pt) => {
    const v = viewRef.current
    gesture.current = { mode: 'pan', sx: p.x, sy: p.y, ox: v.x, oy: v.y, moved: false }
  }

  const startPinch = () => {
    const [a, b] = [...pointers.current.values()]
    const mid = localPoint({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
    const v = viewRef.current
    gesture.current = {
      mode: 'pinch',
      dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      k: v.k,
      wx: (mid.x - v.x) / v.k,
      wy: (mid.y - v.y) / v.k,
    }
    setDragging(true)
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const target = e.target as HTMLElement
    if (target.closest('.zoom-controls')) return // butonların tıklaması bozulmasın
    e.preventDefault() // metin seçimini ve yerel sürüklemeyi engelle
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    setSmooth(false)

    if (pointers.current.size === 2) {
      startPinch()
      return
    }
    if (pointers.current.size > 2) return

    const cardEl = target.closest<HTMLElement>('[data-card-id]')
    if (cardEl) {
      const id = cardEl.dataset.cardId!
      const p = posRef.current[id]
      gesture.current = { mode: 'card', id, sx: e.clientX, sy: e.clientY, ox: p.x, oy: p.y, moved: false }
    } else {
      startPan({ x: e.clientX, y: e.clientY })
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = gesture.current
    if (!g) return

    if (g.mode === 'pinch') {
      if (pointers.current.size < 2) return
      const [a, b] = [...pointers.current.values()]
      const mid = localPoint({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
      const k = clamp((g.k * Math.hypot(a.x - b.x, a.y - b.y)) / g.dist, MIN_K, MAX_K)
      setView({ k, x: mid.x - g.wx * k, y: mid.y - g.wy * k })
      return
    }

    const dx = e.clientX - g.sx
    const dy = e.clientY - g.sy
    if (!g.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      g.moved = true
      setDragging(true)
    }
    if (g.mode === 'card') {
      const k = viewRef.current.k
      const id = g.id
      setPos((p) => ({ ...p, [id]: { x: g.ox + dx / k, y: g.oy + dy / k } }))
    } else {
      setView((v) => ({ ...v, x: g.ox + dx, y: g.oy + dy }))
    }
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.delete(e.pointerId)
    const g = gesture.current

    if (g?.mode === 'pinch') {
      // Bir parmak kalırsa, zıplamadan kaydırmaya devam et
      const rest = [...pointers.current.values()][0]
      if (rest) {
        startPan(rest)
        ;(gesture.current as Extract<Gesture, { mode: 'pan' }>).moved = true
      } else {
        gesture.current = null
        setDragging(false)
      }
      return
    }

    gesture.current = null
    setDragging(false)
    if (!g || e.type !== 'pointerup') return
    if (g.mode === 'card') {
      if (g.moved) savePositions(book.id, posRef.current)
      else setSelected((s) => (s === g.id ? null : g.id))
    } else if (!g.moved) {
      setSelected(null)
    }
  }

  const onHover = useCallback((id: string | null) => {
    if (!gesture.current) setHovered(id)
  }, [])

  const resetLayout = () => {
    const p = computeLayout(book)
    savePositions(book.id, null)
    setPos(p)
    fit(p, true)
  }

  const pick = (id: string) => {
    setSelected(id)
    setQuery('')
    centerOn(id)
  }

  const toggleType = (type: RelationType) =>
    setTypes((s) => {
      const n = new Set(s)
      if (n.has(type)) n.delete(type)
      else n.add(type)
      return n
    })

  const cardState = (id: string) => {
    if (!active) return 'idle' as const
    if (id === active) return 'active' as const
    return related?.has(id) ? ('related' as const) : ('dim' as const)
  }

  return (
    <div className="board-page">
      <header className="toolbar">
        <a className="back" href="#/">
          {t.back}
        </a>
        <div className="toolbar-title">
          <span className="toolbar-book">{book.title[lang]}</span>
          <span className="toolbar-author">{book.author[lang]}</span>
        </div>

        <div className="search">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && hits[0]) pick(hits[0].character.id)
              if (e.key === 'Escape') setQuery('')
            }}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchLabel}
          />
          {query && (
            <ul className="search-results">
              {hits.length === 0 && <li className="search-empty">{t.noResults}</li>}
              {hits.map(({ character, matched }) => (
                <li key={character.id}>
                  <button onClick={() => pick(character.id)}>
                    <b>{character.name[lang]}</b>
                    {matched !== character.name[lang] && <span> “{matched}”</span>}
                    <small>{character.fullName[lang]}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="filters">
          {RELATION_TYPES.map((r) => (
            <button
              key={r.id}
              className={`filter ${types.has(r.id) ? 'on' : 'off'}`}
              style={{ '--c': r.color } as CSSProperties}
              aria-pressed={types.has(r.id)}
              onClick={() => toggleType(r.id)}
            >
              <span className="filter-dot" />
              {t.relationTypes[r.id]}
            </button>
          ))}
          <label className={`spoiler-toggle ${spoilers ? 'on' : ''}`}>
            <input type="checkbox" checked={spoilers} onChange={(e) => setSpoilers(e.target.checked)} />
            {t.spoiler}
          </label>
          <LangSwitch />
        </div>
      </header>

      <div className="board-body">
        <div
          ref={containerRef}
          className={`canvas ${dragging ? 'is-dragging' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onLostPointerCapture={onPointerUp}
        >
          <div
            className={`world ${smooth ? 'smooth' : ''}`}
            style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.k})` }}
          >
            <EdgeLayer relations={visible} positions={pos} active={active} labelSize={labelSize} lang={lang} />
            {book.characters.map((c) => (
              <CharacterCard
                key={c.id}
                character={c}
                lang={lang}
                x={pos[c.id].x}
                y={pos[c.id].y}
                state={cardState(c.id)}
                onHover={onHover}
              />
            ))}
          </div>

          <div className="zoom-controls">
            <button onClick={() => zoomButton(1.25)} aria-label={t.zoomIn} title={t.zoomIn}>
              +
            </button>
            <button onClick={() => zoomButton(0.8)} aria-label={t.zoomOut} title={t.zoomOut}>
              −
            </button>
            <button onClick={() => fit(posRef.current, true)} aria-label={t.fit} title={t.fit}>
              ⤢
            </button>
            <button onClick={resetLayout} aria-label={t.resetLayout} title={t.resetLayout}>
              ↺
            </button>
          </div>
        </div>

        <SidePanel
          book={book}
          character={selected ? (byId.get(selected) ?? null) : null}
          relations={visible}
          hiddenSpoilers={hiddenSpoilers}
          byId={byId}
          onSelect={pick}
          onClose={() => setSelected(null)}
        />
      </div>
    </div>
  )
}
