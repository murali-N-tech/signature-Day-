import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Film } from 'lucide-react'
import Dialog from './Dialog.jsx'
import { mediaUrl } from '../lib/media.js'

function Video({ media, onError, label, videoRef }) {
  const localRef = useRef(null)
  const ref = videoRef ?? localRef
  const [ratio, setRatio] = useState(() => media.width && media.height ? media.width / media.height : 16 / 9)

  useEffect(() => {
    const video = ref.current
    return () => video?.pause()
  }, [ref])

  return (
    <video
      ref={ref}
      controls
      playsInline
      preload="metadata"
      src={mediaUrl(media.src)}
      poster={mediaUrl(media.poster)}
      aria-label={label}
      width={media.width}
      height={media.height}
      onLoadedMetadata={(event) => {
        const { videoWidth, videoHeight } = event.currentTarget
        if (videoWidth && videoHeight) setRatio(videoWidth / videoHeight)
      }}
      onError={onError}
      style={{ aspectRatio: ratio, maxWidth: 'min(100%, ' + 62 * ratio + 'dvh)' }}
      className="mx-auto block h-auto w-full bg-film object-contain"
    >
      {media.captions && (
        <track
          kind="captions"
          src={mediaUrl(media.captions)}
          srcLang={media.captionLanguage || 'en'}
          label={media.captionLabel || 'English'}
        />
      )}
    </video>
  )
}

export function FilmScreening({ site, opener, onClose }) {
  const { film, title } = site
  const videoRef = useRef(null)
  const [failed, setFailed] = useState(false)

  function closeFilm() {
    videoRef.current?.pause()
    onClose()
  }

  return (
    <Dialog title={title} subtitle={film.sample ? 'Sample farewell film' : 'Farewell film'} opener={opener} onClose={closeFilm} className="max-w-5xl">
      <div className="p-3 sm:p-5">
        {failed ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-line bg-sage p-6 text-center" role="status">
            <Film size={27} className="text-forest" aria-hidden="true" />
            <p className="font-semibold text-sepia">The film couldn’t load.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border-2 border-sepia bg-film">
            <Video media={film} label={title + ' farewell film'} videoRef={videoRef} onError={() => setFailed(true)} />
          </div>
        )}
        <a href="#chapters" className="btn btn-outline mt-3" onClick={closeFilm}>
          Explore the chapters <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
    </Dialog>
  )
}

function GalleryItem({ item }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <p className="p-8 text-center text-ivory" role="status">This memory couldn’t load.</p>
  if (item.type === 'video') return <Video media={item} label={item.alt || item.caption} onError={() => setFailed(true)} />

  return (
    <img
      src={mediaUrl(item.src)}
      alt={item.alt}
      width={item.width}
      height={item.height}
      className="mx-auto block max-h-[59dvh] max-w-full object-contain"
      onError={() => setFailed(true)}
    />
  )
}

export function ChapterViewer({ chapter, opener, onClose }) {
  const [current, setCurrent] = useState(0)
  const count = chapter.items.length
  const item = chapter.items[current]
  const multiple = count > 1

  function go(delta) {
    if (multiple) setCurrent((index) => (index + delta + count) % count)
  }

  function handleKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('video')) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      go(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return (
    <Dialog title={chapter.title} subtitle={chapter.sample ? 'Sample campus memories' : undefined} opener={opener} onClose={onClose} onKeyDown={handleKeyDown} className="max-w-4xl">
      <div className="p-3 sm:p-5">
        {item ? (
          <figure>
            <div className="flex min-h-32 items-center justify-center overflow-hidden rounded-2xl border-2 border-sepia bg-film">
              <GalleryItem key={current} item={item} />
            </div>
            <figcaption className="mt-3 min-h-12 text-sm leading-relaxed font-medium text-sepia sm:text-base" aria-live="polite" aria-atomic="true">
              <span className="mr-2.5 inline-flex rounded-full bg-honey px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-sepia">{current + 1} / {count}</span>
              {item.caption}
            </figcaption>
          </figure>
        ) : <p className="rounded-2xl border-2 border-line bg-sage p-6 font-medium text-muted">This chapter is waiting for its first memory.</p>}
        <div className="mt-3 flex items-center justify-between gap-3">
          <button type="button" className="btn btn-outline" disabled={!multiple} onClick={() => go(-1)}>
            <ChevronLeft size={17} aria-hidden="true" /> Previous
          </button>
          <button type="button" className="btn btn-outline" disabled={!multiple} onClick={() => go(1)}>
            Next <ChevronRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </Dialog>
  )
}
