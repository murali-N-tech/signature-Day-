import { useEffect, useLayoutEffect, useState } from 'react'
import { ArrowUp, Film, Sparkles } from 'lucide-react'
import Chapters from './components/Chapters.jsx'
import ClassAlbum from './components/ClassAlbum.jsx'
import ClassPortrait from './components/ClassPortrait.jsx'
import Credits from './components/Credits.jsx'
import Header from './components/Header.jsx'
import { ChapterViewer, FilmScreening } from './components/MediaViewer.jsx'
import RollingCredits from './components/RollingCredits.jsx'
import ScreeningPoster from './components/ScreeningPoster.jsx'
import SigningDialog from './components/SigningDialog.jsx'
import { farewell } from './data/farewell.js'
import { roster } from './data/roster.js'
import { nextUnsigned, orderRoster } from './lib/album.js'
import { STORAGE_KEY, parseNotes, readNotes, saveNote } from './lib/notes.js'

const batchLabel = 'Class of ' + farewell.batchYear
const classmates = orderRoster(roster)
const classmatesById = new Map(classmates.map((classmate) => [classmate.id, classmate]))
const samples = farewell.sampleNotes.map((note) => ({ ...note, isSample: true }))

export default function App() {
  const [notes, setNotes] = useState(readNotes)
  const [modal, setModal] = useState(null)
  const [arrival, setArrival] = useState(null)
  const [recentId, setRecentId] = useState('')
  const [albumQuery, setAlbumQuery] = useState('')
  const [albumFilter, setAlbumFilter] = useState('all')
  const [flippedId, setFlippedId] = useState('')
  const [creditQuery, setCreditQuery] = useState('')
  const [chapter, setChapter] = useState('')

  const signedIds = new Set(notes.map((note) => note.recipientId).filter((id) => classmatesById.has(id)))
  const savedCredits = notes.map((note) => ({ ...note, recipient: classmatesById.get(note.recipientId) }))
  const recentNote = savedCredits.find((note) => note.id === recentId)

  useEffect(() => {
    document.title = farewell.title
    function updateNotes(event) {
      if (event.key === STORAGE_KEY) setNotes(parseNotes(event.newValue))
      if (event.key === null) setNotes(readNotes())
    }
    window.addEventListener('storage', updateNotes)
    return () => window.removeEventListener('storage', updateNotes)
  }, [])

  useLayoutEffect(() => {
    if (!arrival || modal) return
    document.getElementById(arrival.anchor)?.scrollIntoView({ block: arrival.block })
    document.getElementById(arrival.focus)?.focus({ preventScroll: true })
    setArrival(null)
  }, [arrival, modal])

  function close() {
    setModal(null)
  }

  function flip(id, showingDetails) {
    setFlippedId(showingDetails ? id : '')
    setArrival({
      anchor: 'album-' + id,
      focus: (showingDetails ? 'details-' : 'detail-button-') + id,
      block: 'nearest',
    })
  }

  function reveal(id, focus = 'details-') {
    setAlbumQuery('')
    setAlbumFilter('all')
    setFlippedId(id)
    setArrival({ anchor: 'album-' + id, focus: focus + id, block: 'center' })
  }

  function selectPortrait(id) {
    close()
    reveal(id)
  }

  function signNext(id) {
    const next = nextUnsigned(classmates, id, signedIds)
    if (next) reveal(next.id, 'sign-button-')
  }

  function startSigning() {
    const next = nextUnsigned(classmates, '', signedIds)
    if (next) reveal(next.id, 'sign-button-')
  }

  function signBatch(event) {
    setModal({ kind: 'sign', opener: event.currentTarget })
  }

  function signClassmate(recipient, opener) {
    setModal({ kind: 'sign', recipient, opener })
  }

  async function addNote(draft) {
    const { note, notes: updated } = await saveNote(draft)
    setNotes(updated)
    setRecentId(note.id)
    setModal((current) => current === modal ? null : current)

    if (note.recipientId) {
      reveal(note.recipientId)
    } else {
      setCreditQuery('')
      setChapter('')
      const id = 'credit-' + note.id
      setArrival({ anchor: id, focus: id, block: 'center' })
    }
  }

  return (
    <>
      <a href="#main-content" className="fixed top-3 left-3 z-30 -translate-y-[200%] rounded-xl border-2 border-sepia bg-honey px-4 py-3 font-bold text-sepia focus:translate-y-0">
        Skip to content
      </a>
      <Header title={farewell.title} onSign={signBatch} />
      <main id="main-content" tabIndex={-1}>
        <ClassAlbum
          roster={classmates}
          site={farewell}
          batchLabel={batchLabel}
          query={albumQuery}
          onQuery={setAlbumQuery}
          filter={albumFilter}
          onFilter={setAlbumFilter}
          flippedId={flippedId}
          signedIds={signedIds}
          receipt={recentNote?.recipientId ? recentNote : null}
          onFlip={flip}
          onSign={signClassmate}
          onNext={signNext}
          onStartSigning={startSigning}
          onPortrait={(opener) => setModal({ kind: 'portrait', opener })}
        />
        <section id="memories" aria-labelledby="memories-title" className="memories-board border-y-2 border-line py-12 sm:py-16">
          <div className="layout-shell">
            <div className="mb-6 sm:mb-8">
              <p className="inline-flex items-center gap-1.5 rounded-full border-2 border-sepia bg-mint px-3 py-1 text-xs font-extrabold tracking-[0.06em] text-sepia shadow-[0_2px_0_#1e2433] uppercase">
                <Film size={14} aria-hidden="true" /> Campus Reels &amp; Snapshots
              </p>
              <h2 id="memories-title" className="section-title mt-3">Memories</h2>
            </div>
            <ScreeningPoster site={farewell} onWatch={(event) => setModal({ kind: 'film', opener: event.currentTarget })} />
            <Chapters chapters={farewell.chapters} onOpen={(value, opener) => setModal({ kind: 'chapter', chapter: value, opener })} />
          </div>
        </section>
        <Credits
          notes={[...savedCredits, ...samples]}
          site={farewell}
          batchLabel={batchLabel}
          query={creditQuery}
          setQuery={(value) => { setCreditQuery(value); setRecentId('') }}
          chapter={chapter}
          setChapter={(value) => { setChapter(value); setRecentId('') }}
          recentNote={recentNote?.recipientId ? null : recentNote}
          onSign={signBatch}
          onRoll={(value, opener) => setModal({ kind: 'rolling', notes: value, opener })}
        />
      </main>
      <footer className="border-t-2 border-sepia bg-forest text-white">
        <div className="layout-shell flex flex-wrap items-center justify-between gap-3 py-5 sm:py-6">
          <p className="flex items-center gap-2.5 text-sm font-bold">
            <span className="inline-flex size-8 items-center justify-center rounded-lg border-2 border-sepia bg-honey text-sepia">
              <Sparkles size={16} aria-hidden="true" />
            </span>
            <span>{batchLabel} · {farewell.college}</span>
          </p>
          <a className="inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-4 text-sm font-bold text-white transition-colors hover:border-honey hover:bg-honey hover:text-sepia focus-visible:outline-honey" href="#album">
            Back to top <ArrowUp size={16} aria-hidden="true" />
          </a>
        </div>
      </footer>
      <SigningDialog
        open={modal?.kind === 'sign'}
        recipient={modal?.recipient}
        opener={modal?.opener}
        chapters={farewell.chapters}
        onClose={close}
        onSave={addNote}
      />
      {modal?.kind === 'portrait' && <ClassPortrait roster={classmates} opener={modal.opener} onClose={close} onSelect={selectPortrait} />}
      {modal?.kind === 'film' && <FilmScreening site={farewell} opener={modal.opener} onClose={close} />}
      {modal?.kind === 'chapter' && <ChapterViewer chapter={modal.chapter} opener={modal.opener} onClose={close} />}
      {modal?.kind === 'rolling' && <RollingCredits site={farewell} batchLabel={batchLabel} notes={modal.notes} opener={modal.opener} onClose={close} />}
    </>
  )
}
