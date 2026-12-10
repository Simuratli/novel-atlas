import type { Book, Character, Relation } from '../types'
import { useLang } from '../i18n'
import { RELATION_COLOR } from '../lib/relations'
import { genitive, possessive } from '../lib/text'
import { Portrait } from './Portrait'

interface Props {
  book: Book
  character: Character | null
  relations: Relation[]
  hiddenSpoilers: number
  byId: Map<string, Character>
  onSelect: (id: string) => void
  onClose: () => void
}

export function SidePanel({ book, character, relations, hiddenSpoilers, byId, onSelect, onClose }: Props) {
  const { lang, t } = useLang()

  if (!character) {
    return (
      <aside className="panel">
        <div className="panel-eyebrow">
          {book.author[lang]} · {book.year}
        </div>
        <h2 className="panel-title">{book.title[lang]}</h2>
        <div className="panel-original">{book.originalTitle}</div>
        <p className="panel-tagline">“{book.tagline[lang]}”</p>

        <h3 className="panel-h">{t.nameGuide}</h3>
        <ul className="guide">
          {book.guide[lang].map((g, i) => (
            <li key={i}>{g}</li>
          ))}
        </ul>

        <h3 className="panel-h">{t.howNamesWork}</h3>
        <ul className="guide">
          {t.namesWork.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>

        <p className="panel-hint">{t.boardHint}</p>
      </aside>
    )
  }

  const own = relations.filter((r) => r.from === character.id || r.to === character.id)

  return (
    <aside className="panel">
      <button className="panel-close" onClick={onClose} aria-label={t.close}>
        ×
      </button>
      <div className="panel-hero">
        <div className="panel-portrait">
          <Portrait character={character} />
        </div>
        <div>
          <div className="panel-eyebrow">{character.role[lang]}</div>
          <h2 className="panel-title">{character.name[lang]}</h2>
          <div className="panel-original">{character.fullName[lang]}</div>
        </div>
      </div>

      {character.nicknames[lang].length > 0 && (
        <>
          <h3 className="panel-h">{t.alsoKnownAs}</h3>
          <div className="chips">
            {character.nicknames[lang].map((n) => (
              <span key={n} className="chip">
                {n}
              </span>
            ))}
          </div>
        </>
      )}

      <p className="panel-desc">{character.description[lang]}</p>

      <h3 className="panel-h">{t.relationsCount(own.length)}</h3>
      <ul className="rel-list">
        {own.map((r, i) => {
          const from = byId.get(r.from)!
          const to = byId.get(r.to)!
          const other = r.from === character.id ? to : from
          const label = (
            <em style={{ color: RELATION_COLOR[r.type] }}>{r.label[lang]}</em>
          )
          return (
            <li key={i}>
              <button className="rel-row" onClick={() => onSelect(other.id)}>
                <span className="rel-dot" style={{ background: RELATION_COLOR[r.type] }} />
                <span className="rel-mini">
                  <Portrait character={other} />
                </span>
                <span className="rel-text">
                  <span className="rel-sentence">
                    {lang === 'tr' ? (
                      <>
                        <b>{from.name.tr}</b>, {genitive(to.name.tr)} {label}
                      </>
                    ) : (
                      <>
                        <b>{from.name.en}</b> is {possessive(to.name.en)} {label}
                      </>
                    )}
                    {r.spoiler && <span className="spoiler-tag">spoiler</span>}
                  </span>
                  {r.note && <span className="rel-note">{r.note[lang]}</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {hiddenSpoilers > 0 && <p className="panel-hint">{t.hiddenSpoilers(hiddenSpoilers)}</p>}
    </aside>
  )
}
