import { useLang } from '../i18n'
import type { Lang } from '../types'

const LANGS: { id: Lang; label: string }[] = [
  { id: 'tr', label: 'TR' },
  { id: 'en', label: 'EN' },
]

export function LangSwitch() {
  const { lang, setLang, t } = useLang()
  return (
    <div className="lang-switch" role="group" aria-label={t.language}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          className={lang === l.id ? 'on' : ''}
          aria-pressed={lang === l.id}
          onClick={() => setLang(l.id)}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}
