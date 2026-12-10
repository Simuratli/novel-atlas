import type { CSSProperties } from 'react'
import { BOOKS } from '../data'
import { useLang } from '../i18n'
import { LangSwitch } from './LangSwitch'

export function Home() {
  const { lang, t } = useLang()
  return (
    <main className="home">
      <div className="home-topbar">
        <LangSwitch />
      </div>
      <header className="home-header">
        <div className="home-suits">♠ ♥ ♦ ♣</div>
        <h1>{t.appName}</h1>
        <p>{t.homeIntro}</p>
      </header>

      <section className="shelf">
        {BOOKS.map((b) => (
          <a
            key={b.id}
            className="book"
            href={`#/kitap/${b.id}`}
            style={{ '--from': b.cover.from, '--to': b.cover.to, '--accent': b.cover.accent } as CSSProperties}
          >
            <div className="book-spine" />
            <div className="book-cover">
              <div className="book-frame">
                <div className="book-author">{b.author[lang]}</div>
                <div className="book-ornament">❦</div>
                <h2 className="book-title">{b.title[lang]}</h2>
                <div className="book-original">{b.originalTitle}</div>
                <div className="book-ornament">✦</div>
                <div className="book-year">{b.year}</div>
              </div>
            </div>
            <div className="book-meta">
              <span>
                {b.characters.length} {t.characters}
              </span>
              <span>
                {b.relations.length} {t.relations}
              </span>
            </div>
          </a>
        ))}
      </section>
    </main>
  )
}
