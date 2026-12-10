export type Lang = 'tr' | 'en'
/** Her dilde ayrı metin */
export type Text = Record<Lang, string>
export type TextList = Record<Lang, string[]>

export type Gender = 'm' | 'f'
export type Age = 'child' | 'young' | 'mid' | 'old'
export type Look = 'officer' | 'clergy' | 'student' | 'noble'
export type Suit = 'spade' | 'heart' | 'diamond' | 'club'
export type RelationType = 'aile' | 'ask' | 'dusmanlik' | 'dostluk' | 'diger'

export interface Character {
  id: string
  /** Kartta görünen kısa ad */
  name: Text
  /** Ad + baba adı + soyadı */
  fullName: Text
  /** Romanda geçen küçültme / lakap / hitap biçimleri */
  nicknames: TextList
  gender: Gender
  age: Age
  look?: Look
  /** Kart üzerindeki değer (A, K, Q, J, 10...) */
  rank: string
  suit: Suit
  role: Text
  description: Text
  /** İsteğe bağlı gerçek görsel: public/portraits/... yolu */
  image?: string
}

/**
 * Yön: `from`, `to`'nun `label`'ıdır.
 * TR: "Fyodor, Dmitri'nin babası"  •  EN: "Fyodor is Dmitri's father"
 */
export interface Relation {
  from: string
  to: string
  label: Text
  type: RelationType
  note?: Text
  spoiler?: boolean
}

export interface Book {
  id: string
  title: Text
  originalTitle: string
  author: Text
  year: number
  tagline: Text
  cover: { from: string; to: string; accent: string }
  guide: TextList
  characters: Character[]
  relations: Relation[]
}
