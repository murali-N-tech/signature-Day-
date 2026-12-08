import { ArrowRight, Clapperboard, Play } from 'lucide-react'
import { mediaUrl } from '../lib/media.js'

export default function ScreeningPoster({ site, onWatch }) {
  const { opening, film } = site
  const { poster } = opening

  return (
    <section id="screening" aria-labelledby="poster-title" className="grid overflow-hidden rounded-3xl border-2 border-sepia bg-paper shadow-[0_6px_0_#1e2433] md:grid-cols-[1.4fr_1fr]">
      <figure className="border-b-2 border-line bg-ivory/60 p-3 sm:p-4 md:border-r-2 md:border-b-0">
        <picture className="block aspect-[16/9] overflow-hidden rounded-2xl border-2 border-line bg-sage">
          {poster.mobileSrc && <source media="(max-width: 639px)" srcSet={mediaUrl(poster.mobileSrc)} />}
          <img
            src={mediaUrl(poster.src)}
            alt={poster.alt}
            width={poster.width}
            height={poster.height}
            loading="lazy"
            decoding="async"
            className="size-full object-cover object-[63%_center]"
          />
        </picture>
        <figcaption className="pt-2.5 pr-2 pb-0.5 pl-1 text-xs font-semibold text-muted">
          {poster.caption}{poster.sample && ' · Sample still'}
        </figcaption>
      </figure>
      <div className="self-center px-5 py-6 sm:px-8 sm:py-9">
        <p className="inline-flex -rotate-1 items-center gap-1.5 rounded-full border-2 border-sepia bg-honey px-3 py-1 text-[0.7rem] font-extrabold tracking-[0.08em] text-sepia uppercase shadow-[0_2px_0_#1e2433]">
          <Clapperboard size={13} aria-hidden="true" /> Now Screening
        </p>
        <h3 id="poster-title" className="mt-3 font-editorial text-[clamp(2.25rem,4.6vw,4rem)] leading-[0.98] font-semibold tracking-[-0.025em] text-sepia">
          {opening.headline} <span className="marker-highlight">{opening.emphasis}</span>
        </h3>
        <p className="mt-3 max-w-sm text-sm leading-relaxed font-medium text-muted sm:text-base">{opening.description}</p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {mediaUrl(film.src) ? (
            <>
              <button className="btn btn-primary" type="button" onClick={onWatch}>
                <Play size={17} fill="currentColor" aria-hidden="true" /> Watch the film
              </button>
              <a className="btn btn-outline" href="#chapters">
                Browse chapters <ArrowRight size={16} aria-hidden="true" />
              </a>
            </>
          ) : (
            <a className="btn btn-primary" href="#chapters">
              Explore the chapters <ArrowRight size={17} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
