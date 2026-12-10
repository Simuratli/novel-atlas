import { useEffect, useState } from 'react'
import { BOOKS } from './data'
import { LangProvider, useLang } from './i18n'
import { Background } from './components/Background'
import { Home } from './components/Home'
import { BookBoard } from './components/BookBoard'

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

function Routes() {
  const { lang, t } = useLang()
  const hash = useHash()
  const match = hash.match(/^#\/kitap\/([\w-]+)(?:\/([\w-]+))?/)
  const book = match ? BOOKS.find((b) => b.id === match[1]) : undefined

  useEffect(() => {
    document.title = book ? `${book.title[lang]} · ${t.appName}` : t.appName
  }, [book, lang, t])

  return book ? <BookBoard key={book.id} book={book} initialSelected={match?.[2] ?? null} /> : <Home />
}

export default function App() {
  return (
    <LangProvider>
      <Background />
      <Routes />
    </LangProvider>
  )
}
