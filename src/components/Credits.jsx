import { CheckCircle2, HardDrive, PenLine, Play, Search, Sparkles, X } from 'lucide-react'
import DownloadButton from './DownloadButton.jsx'
import { DrawnSignature, TypedSignature } from './SignaturePad.jsx'
import { inkColor } from '../lib/notes.js'

const noteTints = ['note-tint-0', 'note-tint-1', 'note-tint-2', 'note-tint-3', 'note-tint-4']
const tapeTints = ['bg-rose/95', 'bg-sage/95', 'bg-honey/90', 'bg-lavender/95', 'bg-mint/95']

export function CreditCard({ note, site, batchLabel, index = 0, allowDownload = false, recent = false, rolling = false }) {
  const chapterTitle = site.chapters.find((chapter) => chapter.id === note.chapterId)?.title
  const id = (rolling ? 'rolling-' : 'credit-') + note.id
  const ink = inkColor(note.ink)
  const tintClass = noteTints[index % noteTints.length]
  const tapeClass = tapeTints[index % tapeTints.length]

  return (
    <article
      id={id}
      tabIndex={rolling ? undefined : -1}
      aria-labelledby={id + '-name'}
      className={
        tintClass +
        ' relative flex h-full min-w-0 flex-col rounded-2xl border-2 border-sepia/20 p-5 shadow-[0_4px_0_#d6deef] transition-transform duration-150 hover:-translate-y-0.5 sm:p-6 ' +
        (recent ? 'ring-3 ring-forest ring-offset-4 ring-offset-ivory' : '')
      }
    >
      <span className={'washi-tape ' + tapeClass} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <span className="font-editorial text-4xl leading-none font-bold text-forest/75" aria-hidden="true">“</span>
        {note.isSample && (
          <span className="rounded-full border border-sepia/20 bg-paper/80 px-2.5 py-0.5 text-[0.62rem] font-extrabold tracking-[0.1em] text-muted uppercase">
            Sample note
          </span>
        )}
      </div>
      {note.recipientId && (
        <p className="mb-1.5 inline-flex w-fit rounded-full bg-paper/85 px-2.5 py-0.5 text-xs font-extrabold text-forest [overflow-wrap:anywhere]">
          {note.recipient ? 'To ' + note.recipient.fullName : 'For a classmate'}
        </p>
      )}
      <blockquote className="mt-1 mb-5 grow font-quote text-[1.45rem] leading-[1.22] whitespace-pre-wrap text-sepia [overflow-wrap:anywhere] lg:text-[1.6rem]">
        {note.message}
      </blockquote>
      <div className="flex min-h-13 items-center">
        {note.signatureMode === 'draw'
          ? <DrawnSignature strokes={note.strokes} ink={ink} name={note.name} />
          : <TypedSignature name={note.name} ink={ink} className="text-[2.2rem]" />}
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t-2 border-sepia/10 pt-3">
        <h3 id={id + '-name'} className="text-sm font-extrabold text-sepia [overflow-wrap:anywhere]">{note.name}</h3>
        {chapterTitle && (
          <span className="rounded-full bg-paper/75 px-2.5 py-0.5 text-[0.7rem] font-bold text-muted">
            {chapterTitle}
          </span>
        )}
      </div>
      {allowDownload && <DownloadButton note={note} site={site} batchLabel={batchLabel} className="mt-1.5 text-forest" />}
    </article>
  )
}

export default function Credits({
  notes, site, batchLabel, query, setQuery, chapter, setChapter, recentNote, onSign, onRoll,
}) {
  const search = query.trim().toLocaleLowerCase()
  const results = notes.filter((note) => (
    (!chapter || note.chapterId === chapter) &&
    (!search || [note.name, note.message, note.recipient?.fullName].some((value) => value?.toLocaleLowerCase().includes(search)))
  ))

  function clearFilters() {
    setQuery('')
    setChapter('')
  }

  return (
    <section id="credits" aria-labelledby="credits-title" className="credits-stage py-12 sm:py-16 lg:py-20">
      <div className="layout-shell">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-line pb-6 sm:gap-6">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border-2 border-sepia bg-rose px-3 py-1 text-xs font-extrabold tracking-[0.06em] text-sepia shadow-[0_2px_0_#1e2433] uppercase">
              <Sparkles size={13} aria-hidden="true" /> The Signature Wall
            </p>
            <h2 id="credits-title" className="section-title mt-3">The closing credits.</h2>
            <p className="mt-2.5 flex items-center gap-2 text-sm font-medium text-muted">
              <HardDrive size={16} className="text-forest" aria-hidden="true" /> Notes save automatically in this browser
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" className="btn btn-outline" disabled={!results.length} onClick={(event) => onRoll(results, event.currentTarget)}>
              <Play size={16} aria-hidden="true" /> Play rolling credits
            </button>
            <button type="button" className="btn btn-primary" onClick={onSign}>
              <PenLine size={16} aria-hidden="true" /> Sign the batch
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-line bg-paper/90 p-3.5 sm:mt-6 sm:gap-4 sm:p-4">
          <div className="relative w-full sm:max-w-76">
            <label className="sr-only" htmlFor="credit-search">Search notes by name or message</label>
            <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-forest" aria-hidden="true" />
            <input
              type="search"
              id="credit-search"
              className="album-search field min-h-11 pr-10 pl-10 text-sm font-medium"
              placeholder="Search names or messages..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button type="button" className="absolute inset-y-0 right-0 inline-flex min-w-10 items-center justify-center rounded-xl text-forest hover:bg-sage" aria-label="Clear note search" onClick={() => setQuery('')}>
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <fieldset className="flex min-w-0 flex-wrap gap-2">
            <legend className="sr-only">Filter by chapter</legend>
            {[{ id: '', title: 'All chapters' }, ...site.chapters].map((option) => (
              <label key={option.id} className="relative cursor-pointer rounded-full">
                <input
                  type="radio"
                  name="credit-chapter"
                  className="peer sr-only"
                  checked={chapter === option.id}
                  value={option.id}
                  onChange={() => setChapter(option.id)}
                />
                <span className="inline-flex min-h-10 items-center rounded-full border-2 border-line bg-ivory px-3.5 text-xs font-bold text-muted transition-all hover:border-forest hover:text-sepia peer-checked:border-sepia peer-checked:bg-honey peer-checked:text-sepia peer-checked:shadow-[0_2px_0_#1e2433] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest">
                  {option.title}
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <div role="status" className="sr-only">
          {recentNote ? 'Added to the credits. ' : ''}{results.length} {results.length === 1 ? 'note' : 'notes'} shown.
        </div>
        {recentNote && (
          <div className="celebration-pop mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border-2 border-sepia bg-mint px-4 py-3 text-sepia shadow-[0_4px_0_#1e2433]">
            <p className="flex items-center gap-2 text-sm font-extrabold">
              <CheckCircle2 size={18} className="text-mint-ink" aria-hidden="true" /> Your signature is up on the wall!
            </p>
            <DownloadButton note={recentNote} site={site} batchLabel={batchLabel} />
          </div>
        )}

        {results.length ? (
          <ul className="mt-6 grid items-stretch gap-5 pt-1 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {results.map((note, index) => (
              <li key={(note.isSample ? 'sample:' : 'saved:') + note.id} className="min-w-0">
                <CreditCard note={note} index={index} site={site} batchLabel={batchLabel} allowDownload={!note.isSample} recent={!note.isSample && recentNote?.id === note.id} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-2xl border-2 border-line bg-paper px-5 py-10 text-center">
            <p className="font-editorial text-3xl font-semibold text-sepia">{notes.length ? 'No notes match these filters.' : 'The wall is yours to start!'}</p>
            {notes.length
              ? <button type="button" className="btn btn-fun mt-4" onClick={clearFilters}>Clear filters</button>
              : <button type="button" className="btn btn-primary mt-4" onClick={onSign}>Sign the batch</button>}
          </div>
        )}
      </div>
    </section>
  )
}
