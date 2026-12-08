import { useRef } from 'react'
import { ArrowLeft, ArrowRight, Check, Grid3X3, MessageSquareHeart, PenLine, Search, Sparkles, X } from 'lucide-react'
import { findClassmates, firstName } from '../lib/album.js'
import DownloadButton from './DownloadButton.jsx'
import Portrait from './Portrait.jsx'

const tapeColors = [
  'bg-honey/85',
  'bg-rose/95',
  'bg-mint/90',
  'bg-sage/95',
  'bg-lavender/90',
]

function SignedMark() {
  return (
    <span className="inline-flex -rotate-3 items-center gap-1 rounded-full border-2 border-sepia bg-mint px-2 py-0.5 text-[0.62rem] leading-tight font-extrabold text-sepia shadow-[0_2px_0_#1e2433] sm:px-2.5 sm:text-[0.68rem]">
      <Check size={12} strokeWidth={3} className="shrink-0 text-mint-ink" aria-hidden="true" />
      Signed!
    </span>
  )
}

function AlbumCard({
  classmate, index, active, signed, canSignNext, receipt, site, batchLabel, onFlip, onSign, onNext,
}) {
  const { id, fullName, rollNumber, memory, demoDetails } = classmate
  const branch = classmate.branch ?? site.branch
  const section = classmate.section ?? site.section
  const givenName = firstName(classmate)
  const tapeClass = tapeColors[index % tapeColors.length]

  return (
    <li id={'album-' + id} className="album-card min-w-0">
      <article className="album-swing relative h-full" data-side={active ? 'details' : 'photo'}>
        <div
          className="album-face album-front relative flex h-full flex-col rounded-2xl border-2 border-line bg-paper p-2.5 sm:p-3"
          aria-hidden={active || undefined}
          inert={active}
        >
          <span className={'washi-tape ' + tapeClass} aria-hidden="true" />
          <div className="relative">
            <Portrait classmate={classmate} eager={index < 5} />
            {signed && <div className="absolute top-2 right-2"><SignedMark /></div>}
            {memory && !signed && (
              <span
                className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full border border-sepia/20 bg-honey/95 text-sepia shadow-xs"
                title="Has a classmate memory"
                aria-hidden="true"
              >
                <MessageSquareHeart size={13} />
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col px-0.5 pt-2.5 pb-1 sm:px-1 sm:pt-3">
            <div className="flex items-start justify-between gap-1.5">
              <h3 className="font-editorial text-[clamp(1.15rem,2.4vw,1.5rem)] leading-[1.08] font-semibold text-sepia [overflow-wrap:anywhere]">
                {fullName}
              </h3>
            </div>
            <p className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-full bg-sage px-2 py-0.5 text-[0.68rem] font-extrabold tracking-[0.04em] text-forest tabular-nums">
              #{rollNumber}
            </p>
            <div className="mt-auto pt-2.5">
              <button
                type="button"
                id={'detail-button-' + id}
                className="inline-flex min-h-10 w-full items-center justify-between gap-1.5 rounded-xl bg-ivory px-2.5 py-1.5 text-left text-[0.72rem] font-bold text-forest transition-colors after:absolute after:inset-0 hover:bg-honey/45 sm:text-xs"
                aria-label={'View details for ' + fullName + ', roll number ' + rollNumber}
                onClick={() => onFlip(id, true)}
              >
                <span>{signed ? 'View note' : 'Flip & sign'}</span>
                <ArrowRight size={14} className="shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <div
          className="album-face album-back absolute inset-0 flex min-w-0 flex-col overflow-hidden rounded-2xl border-2 border-forest bg-sage"
          aria-hidden={!active || undefined}
          inert={!active}
        >
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4">
            <div className="flex flex-wrap items-start justify-between gap-1.5">
              <h3 id={'details-' + id} tabIndex={-1} className="font-editorial text-[clamp(1.28rem,2.7vw,1.75rem)] leading-[1.05] font-semibold text-sepia [overflow-wrap:anywhere]">
                {fullName}
              </h3>
              {signed && <SignedMark />}
            </div>
            <p className="mt-1 inline-flex rounded-full bg-paper/85 px-2.5 py-0.5 text-[0.7rem] font-extrabold text-forest tabular-nums">
              Roll {rollNumber}
            </p>
            {receipt && (
              <div className="celebration-pop mt-2.5 rounded-xl border-2 border-sepia bg-honey px-2.5 py-2 text-sepia shadow-[0_2px_0_#1e2433]">
                <p className="text-[0.72rem] leading-tight font-extrabold" role="status">Signed for {givenName}!</p>
                <DownloadButton note={receipt} site={site} batchLabel={batchLabel} className="mt-0.5 text-sepia" />
              </div>
            )}
            {(branch || section) && (
              <p className="mt-2.5 text-[0.72rem] leading-relaxed font-semibold text-muted [overflow-wrap:anywhere]">
                {[branch, section].filter(Boolean).join(' · ')}
              </p>
            )}
            {memory && (
              <blockquote className="mt-2.5 rounded-xl border border-line bg-paper p-2.5 font-quote text-[1.05rem] leading-snug text-sepia italic shadow-xs [overflow-wrap:anywhere]">
                “{memory}”
              </blockquote>
            )}
            {demoDetails && <p className="mt-2 text-[0.65rem] font-semibold text-muted">Sample details</p>}
          </div>
          <div className="flex shrink-0 flex-col gap-1.5 px-2.5 pb-2.5 sm:px-3.5 sm:pb-3.5">
            <button
              type="button"
              id={'sign-button-' + id}
              className="btn btn-primary w-full gap-1.5 px-2 text-[0.74rem] sm:text-xs"
              onClick={(event) => onSign(classmate, event.currentTarget)}
            >
              <PenLine size={13} className="shrink-0" aria-hidden="true" />
              <span className="[overflow-wrap:anywhere]">Sign {givenName}’s page</span>
            </button>
            {signed && canSignNext && (
              <button type="button" className="btn btn-fun w-full gap-1 px-2 text-[0.7rem] sm:text-xs" onClick={() => onNext(id)}>
                Pass the pen <ArrowRight size={13} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              className="inline-flex min-h-9 items-center justify-center gap-1 rounded-xl text-[0.72rem] font-bold text-forest hover:bg-paper/75 sm:text-xs"
              onClick={() => onFlip(id, false)}
            >
              <ArrowLeft size={13} className="shrink-0" aria-hidden="true" /> Back to photo
            </button>
          </div>
        </div>
      </article>
    </li>
  )
}

export default function ClassAlbum({
  roster, site, batchLabel, query, onQuery, filter, onFilter, flippedId, signedIds, receipt, onFlip, onSign, onNext, onStartSigning, onPortrait,
}) {
  const search = useRef(null)
  const searchResults = findClassmates(roster, query)
  const results = searchResults.filter((classmate) => {
    if (filter === 'unsigned') return !signedIds.has(classmate.id)
    if (filter === 'signed') return signedIds.has(classmate.id)
    if (filter === 'memories') return Boolean(classmate.memory)
    return true
  })

  const signedCount = signedIds.size
  const totalCount = roster.length
  const progressPct = totalCount ? Math.round((signedCount / totalCount) * 100) : 0
  const memoryCount = roster.filter((c) => Boolean(c.memory)).length

  const filterOptions = [
    { id: 'all', label: 'All friends', count: totalCount },
    { id: 'unsigned', label: 'Not signed yet', count: totalCount - signedCount },
    { id: 'signed', label: 'Signed by you', count: signedCount },
    { id: 'memories', label: 'With memories', count: memoryCount },
  ]

  const sampleContent = [
    roster.some((classmate) => classmate.demoDetails) && 'roster details',
    roster.some((classmate) => !classmate.image && classmate.demoPortrait) && 'portraits',
  ].filter(Boolean)

  function clearSearch() {
    onQuery('')
    onFilter('all')
    search.current?.focus()
  }

  return (
    <section id="album" aria-labelledby="album-title" className="album-section pt-6 pb-12 sm:pt-10 sm:pb-18 lg:pt-12">
      <div className="layout-shell">
        <div className="grid items-end gap-6 lg:grid-cols-[1.25fr_0.85fr]">
          <header>
            <p className="inline-flex flex-wrap items-center gap-2 rounded-full border-2 border-sepia bg-honey px-3.5 py-1 text-xs font-extrabold tracking-[0.04em] text-sepia shadow-[0_2px_0_#1e2433]">
              <Sparkles size={14} className="shrink-0" aria-hidden="true" />
              <span>{batchLabel}</span>
              {site.section && <span className="border-l-2 border-sepia/30 pl-2">{site.section}</span>}
              <span className="border-l-2 border-sepia/30 pl-2">Signature Day</span>
            </p>
            <h1 id="album-title" className="mt-4 max-w-4xl font-editorial text-[clamp(2.45rem,6vw,4.85rem)] leading-[0.98] font-semibold tracking-[-0.03em] text-sepia">
              {roster.length} friends. <span className="marker-highlight inline-block">One class album.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed font-medium text-muted sm:text-base">
              Flip any Polaroid to read their campus memory or sign their page with your marker. No account needed—notes save right in your browser.
            </p>
          </header>

          <aside aria-label="Signing progress" className="rounded-2xl border-2 border-sepia bg-paper p-4 shadow-[0_4px_0_#1e2433] sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold tracking-[0.1em] text-forest uppercase">Pass the Pen</p>
                <p className="mt-0.5 font-editorial text-xl font-semibold text-sepia sm:text-2xl">
                  {signedCount} of {totalCount} pages signed
                </p>
              </div>
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-sepia bg-mint text-sm font-extrabold text-sepia tabular-nums">
                {progressPct}%
              </span>
            </div>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full border border-sepia/20 bg-sage" role="progressbar" aria-valuenow={signedCount} aria-valuemin={0} aria-valuemax={totalCount} aria-label="Classmates signed">
              <div className="h-full rounded-full bg-forest transition-all duration-300" style={{ width: `${Math.max(progressPct, signedCount ? 4 : 0)}%` }} />
            </div>
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {signedCount < totalCount && (
                <button type="button" className="btn btn-fun flex-1 text-xs sm:text-sm" onClick={onStartSigning}>
                  <PenLine size={15} aria-hidden="true" />
                  {signedCount === 0 ? 'Start signing friends' : 'Sign next friend'}
                </button>
              )}
              <button type="button" className="btn btn-outline flex-1 text-xs sm:text-sm" onClick={(event) => onPortrait(event.currentTarget)}>
                <Grid3X3 size={16} aria-hidden="true" /> See all {roster.length}
              </button>
            </div>
          </aside>
        </div>

        <div className="mt-6 rounded-2xl border-2 border-line bg-paper/90 p-3.5 shadow-xs sm:mt-8 sm:p-4">
          <div className="grid items-center gap-3 md:grid-cols-[minmax(0,24rem)_1fr]">
            <div className="relative">
              <label htmlFor="album-search" className="sr-only">
                Find a classmate by name or roll number
              </label>
              <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-forest" aria-hidden="true" />
              <input
                type="search"
                id="album-search"
                ref={search}
                className="album-search field min-h-11 pr-11 pl-10 text-sm font-medium"
                placeholder="Find friend by name or roll no..."
                value={query}
                onChange={(event) => onQuery(event.target.value)}
              />
              {query && (
                <button type="button" className="absolute inset-y-0 right-0 inline-flex min-w-11 items-center justify-center rounded-xl text-forest hover:bg-sage" aria-label="Clear classmate search" onClick={() => { onQuery(''); search.current?.focus() }}>
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </div>

            <fieldset className="flex min-w-0 flex-wrap gap-2">
              <legend className="sr-only">Filter classmates</legend>
              {filterOptions.map((option) => (
                <label key={option.id} className="relative cursor-pointer rounded-full">
                  <input
                    type="radio"
                    name="album-filter"
                    className="peer sr-only"
                    checked={filter === option.id}
                    value={option.id}
                    onChange={() => onFilter(option.id)}
                  />
                  <span className="inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 border-line bg-ivory px-3 py-1 text-xs font-bold text-muted transition-all hover:border-forest hover:text-sepia peer-checked:border-sepia peer-checked:bg-honey peer-checked:text-sepia peer-checked:shadow-[0_2px_0_#1e2433] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest">
                    <span>{option.label}</span>
                    <span className="rounded-full bg-paper/80 px-1.5 py-0.5 text-[0.65rem] tabular-nums">{option.count}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-3">
          <p className="text-xs font-extrabold text-forest" role="status">
            Showing {results.length} of {roster.length} classmates
          </p>
          {sampleContent.length > 0 && <p className="text-xs font-medium text-muted">Includes sample {sampleContent.join(' and ')}.</p>}
        </div>

        {results.length ? (
          <ul aria-label="Classmates in the album" className="grid grid-cols-2 gap-3.5 pt-1 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {results.map((classmate, index) => (
              <AlbumCard
                key={classmate.id}
                classmate={classmate}
                index={index}
                active={classmate.id === flippedId}
                signed={signedIds.has(classmate.id)}
                canSignNext={signedIds.size < roster.length}
                receipt={receipt?.recipientId === classmate.id ? receipt : undefined}
                site={site}
                batchLabel={batchLabel}
                onFlip={onFlip}
                onSign={onSign}
                onNext={onNext}
              />
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border-2 border-line bg-paper px-5 py-10 text-center shadow-xs">
            <p className="font-editorial text-2xl font-semibold text-sepia sm:text-3xl">No classmates match that filter.</p>
            <p className="mt-1.5 text-sm text-muted">Try clearing your search or switching back to all friends.</p>
            <button type="button" className="btn btn-fun mt-4" onClick={clearSearch}>Show all {roster.length} friends</button>
          </div>
        )}
      </div>
    </section>
  )
}
