import type { Character } from '../types'

const VOWELS = 'aeıioöuü'
const GENITIVE: Record<string, string> = { a: 'ın', ı: 'ın', e: 'in', i: 'in', o: 'un', u: 'un', ö: 'ün', ü: 'ün' }

/** Türkçe tamlayan eki: "Dmitri" → "Dmitri'nin", "Fyodor" → "Fyodor'un" */
export function genitive(name: string): string {
  const lower = name.toLocaleLowerCase('tr')
  let last = 'i'
  for (let i = lower.length - 1; i >= 0; i--) {
    if (VOWELS.includes(lower[i])) {
      last = lower[i]
      break
    }
  }
  const endsWithVowel = VOWELS.includes(lower[lower.length - 1])
  return `${name}'${endsWithVowel ? 'n' : ''}${GENITIVE[last]}`
}

/** İngilizce iyelik: "Dmitri" → "Dmitri's", "Karenin" → "Karenin's", "Myshkin" → "Myshkin's" */
export function possessive(name: string): string {
  return /s$/i.test(name) ? `${name}'` : `${name}'s`
}

/** Arama için normalize: Türkçe harfler, aksanlar ve farklı transliterasyonlar (sh/ş, zh/j, kh/h, y/ı/i) */
export function normalize(s: string): string {
  return s
    .toLocaleLowerCase('tr')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/[ıy]/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/sh/g, 's')
    .replace(/ch/g, 'c')
    .replace(/zh/g, 'j')
    .replace(/kh/g, 'h')
}

export interface SearchHit {
  character: Character
  matched: string
}

export function searchCharacters(characters: Character[], query: string): SearchHit[] {
  const q = normalize(query.trim())
  if (!q) return []
  const hits: SearchHit[] = []
  for (const c of characters) {
    // Her iki dildeki yazımlarda ara (Alyoşa / Alyosha, Rogojin / Rogozhin)
    const candidates = [c.name.tr, c.name.en, c.fullName.tr, c.fullName.en, ...c.nicknames.tr, ...c.nicknames.en]
    const matched = candidates.find((n) => normalize(n).includes(q))
    if (matched) hits.push({ character: c, matched })
  }
  return hits
}
