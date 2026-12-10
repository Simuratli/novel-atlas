import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang, RelationType } from './types'

export interface Dict {
  appName: string
  homeIntro: string
  characters: string
  relations: string
  back: string
  searchPlaceholder: string
  searchLabel: string
  noResults: string
  spoiler: string
  relationTypes: Record<RelationType, string>
  zoomIn: string
  zoomOut: string
  fit: string
  resetLayout: string
  close: string
  nameGuide: string
  howNamesWork: string
  namesWork: ReactNode[]
  boardHint: string
  alsoKnownAs: string
  relationsCount: (n: number) => string
  hiddenSpoilers: (n: number) => string
  language: string
}

const tr: Dict = {
  appName: 'Roman Atlası',
  homeIntro:
    'Rus edebiyatının karmaşık isimleri, baba adları ve iç içe geçmiş ilişkileri için kart kart bir harita. Bir kitap seç, desteyi aç.',
  characters: 'karakter',
  relations: 'ilişki',
  back: '← Kitaplık',
  searchPlaceholder: 'Kim bu? (ör. Mitya, Rodya, Stiva)',
  searchLabel: 'Karakter ara',
  noResults: 'Bu kitapta böyle biri yok',
  spoiler: 'Spoiler',
  relationTypes: { aile: 'Aile', ask: 'Aşk / Tutku', dusmanlik: 'Düşmanlık', dostluk: 'Dostluk', diger: 'Diğer' },
  zoomIn: 'Yakınlaş',
  zoomOut: 'Uzaklaş',
  fit: 'Ekrana sığdır',
  resetLayout: 'Yerleşimi sıfırla',
  close: 'Kapat',
  nameGuide: 'İsim rehberi',
  howNamesWork: 'Rus isimleri nasıl okunur?',
  namesWork: [
    <>
      <b>Ad + baba adı + soyad.</b> “Dmitri <i>Fyodoroviç</i> Karamazov” = Fyodor’un oğlu Dmitri. Kızlarda ek{' '}
      <i>-ovna / -evna</i> olur.
    </>,
    <>
      <b>Ad + baba adı</b> ile hitap saygı ifade eder; <b>küçültme adlar</b> (Mitya, Alyoşa, Sonya) yakınlık ya da
      küçümseme.
    </>,
  ],
  boardHint:
    'Bir karta tıkla, ilişkilerini gör. Boş alanı sürükleyerek kaydır, kartları sürükleyerek taşı. Yakınlaşmak için tekerlek, Ctrl + tekerlek ya da iki parmak.',
  alsoKnownAs: 'Romanda böyle de geçer',
  relationsCount: (n) => `İlişkiler (${n})`,
  hiddenSpoilers: (n) => `${n} ilişki spoiler içerdiği için gizli. Üstteki “Spoiler” anahtarıyla açabilirsin.`,
  language: 'Dil',
}

const en: Dict = {
  appName: 'Novel Atlas',
  homeIntro:
    'A card-by-card map of the tangled names, patronymics and relationships of Russian literature. Pick a book, open the deck.',
  characters: 'characters',
  relations: 'relations',
  back: '← Library',
  searchPlaceholder: 'Who is this? (e.g. Mitya, Rodya, Stiva)',
  searchLabel: 'Search characters',
  noResults: 'No one by that name in this book',
  spoiler: 'Spoilers',
  relationTypes: { aile: 'Family', ask: 'Love / Passion', dusmanlik: 'Hostility', dostluk: 'Friendship', diger: 'Other' },
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fit: 'Fit to screen',
  resetLayout: 'Reset layout',
  close: 'Close',
  nameGuide: 'Name guide',
  howNamesWork: 'How Russian names work',
  namesWork: [
    <>
      <b>First name + patronymic + surname.</b> “Dmitri <i>Fyodorovich</i> Karamazov” = Dmitri, son of Fyodor. For
      daughters the ending is <i>-ovna / -evna</i>.
    </>,
    <>
      Using <b>first name + patronymic</b> is respectful; <b>diminutives</b> (Mitya, Alyosha, Sonya) signal intimacy — or
      condescension.
    </>,
  ],
  boardHint:
    'Click a card to see its relationships. Drag empty space to pan, drag cards to move them. Zoom with the wheel, Ctrl + wheel or two fingers.',
  alsoKnownAs: 'Also appears as',
  relationsCount: (n) => `Relationships (${n})`,
  hiddenSpoilers: (n) => `${n} relationship${n > 1 ? 's are' : ' is'} hidden as spoilers. Use the “Spoilers” switch above to show.`,
  language: 'Language',
}

const DICTS: Record<Lang, Dict> = { tr, en }
const STORAGE_KEY = 'roman-atlasi:lang'

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'tr' || saved === 'en') return saved
  } catch {
    /* yoksay */
  }
  return navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'tr'
}

interface LangCtx {
  lang: Lang
  setLang: (l: Lang) => void
  t: Dict
}

const Ctx = createContext<LangCtx | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem(STORAGE_KEY, l)
    } catch {
      /* yoksay */
    }
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  const value = useMemo(() => ({ lang, setLang, t: DICTS[lang] }), [lang, setLang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang(): LangCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useLang must be used inside LangProvider')
  return c
}
