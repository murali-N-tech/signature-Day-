import { ArrowUpRight, Camera, Film } from 'lucide-react'
import { getChapterCover, mediaUrl } from '../lib/media.js'

const chapterTapes = ['bg-honey/85', 'bg-mint/90', 'bg-rose/95']

function ChapterCard({ chapter, index, onOpen }) {
  const cover = getChapterCover(chapter)
  const itemCount = chapter.items.length
  const tape = chapterTapes[index % chapterTapes.length]

  return (
    <li className="min-w-0">
      <article className="group relative flex h-full flex-col rounded-2xl border-2 border-line bg-paper p-3 shadow-[0_4px_0_#d6deef] transition-all duration-150 focus-within:ring-2 focus-within:ring-forest hover:-translate-y-1 hover:border-forest hover:shadow-[0_6px_0_#254edb]">
        <span className={'washi-tape ' + tape} aria-hidden="true" />
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border-2 border-line/70 bg-sage">
          {cover ? (
            <img
              width={cover.width}
              height={cover.height}
              src={mediaUrl(cover.src)}
              alt={cover.alt}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
            />
          ) : <Film size={28} className="absolute top-1/2 left-1/2 -translate-1/2 text-muted" aria-hidden="true" />}
          {itemCount > 0 && (
            <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full border border-sepia/20 bg-paper/92 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-sepia shadow-xs">
              <Camera size={12} aria-hidden="true" /> {itemCount} {itemCount === 1 ? 'photo' : 'photos'}
            </span>
          )}
        </div>
        <div className="flex w-full grow items-center justify-between gap-3 px-1.5 pt-3.5 pb-1.5 lg:px-2">
          <div className="min-w-0">
            <h4 className="font-editorial text-[clamp(1.45rem,2.6vw,1.95rem)] leading-tight font-semibold text-sepia">
              <button
                type="button"
                className="text-left after:absolute after:inset-0 focus-visible:outline-none"
                aria-describedby={'caption-' + chapter.id}
                onClick={(event) => onOpen(chapter, event.currentTarget)}
              >
                {chapter.title}
              </button>
            </h4>
            <p id={'caption-' + chapter.id} className="mt-1 text-sm leading-relaxed font-medium text-muted">{chapter.caption}</p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-sepia/20 bg-ivory text-forest transition-all group-hover:border-sepia group-hover:bg-honey group-hover:text-sepia" aria-hidden="true">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </article>
    </li>
  )
}

export default function Chapters({ chapters, onOpen }) {
  return (
    <section id="chapters" aria-labelledby="chapters-title" className="mt-10 sm:mt-13">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:mb-6">
        <h3 id="chapters-title" className="font-editorial text-[clamp(1.9rem,4vw,2.9rem)] leading-none font-semibold text-sepia">Campus chapters</h3>
        {chapters.some((chapter) => chapter.sample) && <p className="text-xs font-medium text-muted">Includes sample campus photography.</p>}
      </div>
      <ul className="grid gap-5 sm:grid-cols-3 lg:gap-6">
        {chapters.map((chapter, index) => <ChapterCard key={chapter.id} chapter={chapter} index={index} onOpen={onOpen} />)}
      </ul>
    </section>
  )
}
