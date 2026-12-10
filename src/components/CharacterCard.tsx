import { memo } from 'react'
import type { Character, Lang } from '../types'
import { CARD_H, CARD_W } from '../lib/layout'
import { SUIT_SYMBOL } from '../lib/relations'
import { Portrait } from './Portrait'

interface Props {
  character: Character
  lang: Lang
  x: number
  y: number
  state: 'active' | 'related' | 'dim' | 'idle'
  onHover: (id: string | null) => void
}

export const CharacterCard = memo(function CharacterCard({ character: c, lang, x, y, state, onHover }: Props) {
  const pip = SUIT_SYMBOL[c.suit]
  return (
    <div
      className={`card suit-${c.suit} is-${state}`}
      data-card-id={c.id}
      style={{ left: x, top: y, width: CARD_W, height: CARD_H }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(c.id)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onHover(null)}
      title={c.fullName[lang]}
    >
      <div className="card-inner">
        <div className="corner tl">
          <span className="rank">{c.rank}</span>
          <span className="pip">{pip}</span>
        </div>
        <div className="corner br">
          <span className="rank">{c.rank}</span>
          <span className="pip">{pip}</span>
        </div>
        <div className="portrait-frame">
          <Portrait character={c} />
        </div>
        <div className="card-name">{c.name[lang]}</div>
        <div className="card-role">{c.role[lang]}</div>
      </div>
    </div>
  )
})
