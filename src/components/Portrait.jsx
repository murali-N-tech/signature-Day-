import { useState } from 'react'
import { mediaUrl } from '../lib/media.js'

function initials(fullName) {
  return fullName.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join('').toLocaleUpperCase()
}

export default function Portrait({ classmate, eager = false, compact = false }) {
  const [failed, setFailed] = useState(() => new Set())
  const hasPhoto = Boolean(classmate.image)
  const full = classmate.image || classmate.demoPortrait
  const preview = hasPhoto ? classmate.thumbnail : undefined
  const src = [preview, full].find((path) => path && !failed.has(path))
  const description = hasPhoto ? 'Portrait of ' : 'Sample portrait for '

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border-2 border-line/70 bg-sage">
      {src ? (
        <img
          src={mediaUrl(src)}
          alt={compact ? '' : description + classmate.fullName}
          width="320"
          height="400"
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager && !compact ? 'high' : 'auto'}
          decoding="async"
          style={{ objectPosition: classmate.portraitPosition || '50% 42%' }}
          className="block size-full object-cover"
          onError={() => setFailed((previous) => new Set([...previous, src]))}
        />
      ) : (
        <div
          className="portrait-placeholder flex size-full flex-col items-center justify-center gap-1.5 px-1 text-forest"
          role={compact ? undefined : 'img'}
          aria-label={compact ? undefined : 'Photo unavailable for ' + classmate.fullName}
          aria-hidden={compact || undefined}
        >
          <span className={compact ? 'font-editorial text-2xl font-semibold' : 'font-editorial text-4xl font-semibold sm:text-5xl'}>{initials(classmate.fullName)}</span>
          {!compact && <span className="text-center text-[0.65rem] font-bold text-muted">Photo unavailable</span>}
        </div>
      )}
      {src && !hasPhoto && !compact && (
        <span className="absolute bottom-2 left-2 rounded-full border border-sepia/15 bg-paper/92 px-2 py-0.5 text-[0.58rem] leading-tight font-bold text-sepia shadow-xs sm:text-[0.63rem]">
          Sample
        </span>
      )}
    </div>
  )
}
