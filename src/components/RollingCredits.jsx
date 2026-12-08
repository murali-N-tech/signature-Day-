import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Pause, Play, RotateCcw } from 'lucide-react'
import { prefersReducedMotion } from '../lib/media.js'
import { CreditCard } from './Credits.jsx'
import Dialog from './Dialog.jsx'

const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

export default function RollingCredits({ site, batchLabel, notes, opener, onClose }) {
  const viewport = useRef(null)
  const [reduced, setReduced] = useState(prefersReducedMotion)
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    function update(event) {
      setReduced(event.matches)
      if (event.matches) setPlaying(false)
    }
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!playing || reduced) return undefined
    const container = viewport.current
    let position = container.scrollTop
    let previous
    let frame

    function scroll(now) {
      const elapsed = previous === undefined ? 0 : Math.min(now - previous, 45)
      previous = now
      const limit = container.scrollHeight - container.clientHeight
      position = Math.min(limit, position + elapsed * 0.033)
      container.scrollTop = position

      if (position >= limit) {
        setPlaying(false)
        setFinished(true)
        return
      }
      frame = requestAnimationFrame(scroll)
    }

    frame = requestAnimationFrame(scroll)
    return () => cancelAnimationFrame(frame)
  }, [playing, reduced])

  function toggle() {
    if (finished) viewport.current.scrollTop = 0
    setFinished(false)
    setPlaying(!playing)
  }

  return (
    <Dialog title="Rolling credits" subtitle={batchLabel} opener={opener} onClose={onClose} className="max-w-3xl">
      <div className="p-3 sm:p-5">
        <div
          ref={viewport}
          tabIndex={0}
          role="region"
          aria-label="Farewell notes"
          onWheel={() => setPlaying(false)}
          onTouchStart={() => setPlaying(false)}
          onKeyDown={(event) => { if (scrollKeys.has(event.key)) setPlaying(false) }}
          className="h-[min(53dvh,33rem)] overflow-y-auto overscroll-contain rounded-2xl border-2 border-line bg-sage/65 px-3 sm:px-7"
        >
          <ul className="mx-auto grid max-w-xl gap-5 pt-9 pb-[24dvh]">
            {notes.map((note, index) => (
              <li key={(note.isSample ? 'sample:' : 'saved:') + note.id}>
                <CreditCard note={note} index={index} site={site} batchLabel={batchLabel} rolling />
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {reduced ? (
            <p className="text-xs font-medium text-muted">Reduced motion is on. Scroll to read.</p>
          ) : (
            <button type="button" className="btn btn-primary" onClick={toggle} data-dialog-focus>
              {playing ? <Pause size={16} aria-hidden="true" /> : finished ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              {playing ? 'Pause' : finished ? 'Play again' : 'Resume'}
            </button>
          )}
          <button type="button" className="btn btn-outline" onClick={onClose}>
            <ArrowLeft size={17} aria-hidden="true" /> Return to wall
          </button>
        </div>
      </div>
    </Dialog>
  )
}
