import type { RelationType, Suit } from '../types'

export const RELATION_TYPES: { id: RelationType; color: string }[] = [
  { id: 'aile', color: '#d9b55a' },
  { id: 'ask', color: '#e8708f' },
  { id: 'dusmanlik', color: '#ff6a3d' },
  { id: 'dostluk', color: '#5fc9a8' },
  { id: 'diger', color: '#9aa6cf' },
]

export const RELATION_COLOR = Object.fromEntries(RELATION_TYPES.map((t) => [t.id, t.color])) as Record<
  RelationType,
  string
>

export const SUIT_SYMBOL: Record<Suit, string> = {
  spade: '♠',
  heart: '♥',
  diamond: '♦',
  club: '♣',
}
