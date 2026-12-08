import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { PenLine, RotateCcw, Trash2 } from 'lucide-react'
import { paintStrokes, prepareCanvas } from '../lib/signature.js'

const clampPoint = (value) => Math.round(Math.max(0, Math.min(1, value)) * 10000) / 10000

function useCanvasRedraw(canvasRef, draw) {
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    window.addEventListener('resize', draw)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', draw)
    }
  }, [canvasRef, draw])
}

export function DrawnSignature({ strokes, ink, name }) {
  const canvas = useRef(null)
  const draw = useCallback(() => {
    const surface = prepareCanvas(canvas.current)
    if (!surface) return
    const { context, width, height } = surface
    paintStrokes(context, strokes, ink, { left: 4, top: 5, width: width - 8, height: height - 10 }, { fit: true })
  }, [strokes, ink])
  useCanvasRedraw(canvas, draw)

  return (
    <canvas ref={canvas} className="block h-13 w-full max-w-44" role="img" aria-label={'Handwritten signature by ' + name} />
  )
}

export function TypedSignature({ name, ink, className = '' }) {
  return (
    <span
      className={'block font-hand leading-[1.07] whitespace-normal [overflow-wrap:anywhere] ' + className}
      style={{ color: ink }}
    >
      {name}
    </span>
  )
}

export default function SignaturePad({ strokes, ink, onChange, descriptionId }) {
  const canvas = useRef(null)
  const active = useRef(null)
  const frame = useRef(0)
  const [drawing, setDrawing] = useState(false)

  const draw = useCallback(() => {
    const surface = prepareCanvas(canvas.current)
    if (!surface) return
    const { context, width, height } = surface
    const preview = active.current ? [...strokes, active.current.points] : strokes
    paintStrokes(context, preview, ink, { left: 0, top: 0, width, height }, { lineWidth: 3.2 })
  }, [strokes, ink])
  useCanvasRedraw(canvas, draw)
  useLayoutEffect(() => () => cancelAnimationFrame(frame.current), [])

  function scheduleDraw() {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      if (canvas.current) draw()
    })
  }

  function addPoints(event) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const points = active.current.points
    const samples = event.nativeEvent.getCoalescedEvents?.() ?? []
    for (const sample of samples.length ? samples : [event]) {
      const x = clampPoint((sample.clientX - bounds.left) / bounds.width)
      const y = clampPoint((sample.clientY - bounds.top) / bounds.height)
      const last = points.at(-1)
      if (!last || last[0] !== x || last[1] !== y) points.push([x, y])
    }
  }

  function start(event) {
    if (active.current || (event.pointerType === 'mouse' && event.button !== 0)) return
    if (event.pointerType !== 'mouse' && document.activeElement?.matches('input[type="text"], textarea')) {
      event.currentTarget.focus({ preventScroll: true })
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    active.current = { pointerId: event.pointerId, points: [] }
    addPoints(event)
    setDrawing(true)
    draw()
  }

  function move(event) {
    if (active.current?.pointerId !== event.pointerId) return
    addPoints(event)
    scheduleDraw()
  }

  function finish(event, includePoint) {
    if (active.current?.pointerId !== event.pointerId) return
    if (includePoint) addPoints(event)
    const { points } = active.current
    active.current = null
    cancelAnimationFrame(frame.current)
    setDrawing(false)
    if (points.length) onChange([...strokes, points])
  }

  return (
    <>
      <div className="paper-surface relative overflow-hidden rounded-xl border-2 border-dashed border-forest/35">
        <div className="signing-line pointer-events-none absolute inset-x-[7%] top-[74%] h-0.5" aria-hidden="true" />
        {!strokes.length && !drawing && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 text-sm font-semibold text-muted" aria-hidden="true">
            <PenLine size={18} className="text-forest" /> Sign here like on a friend’s shirt
          </div>
        )}
        <canvas
          ref={canvas}
          tabIndex={-1}
          className="relative block aspect-[3/1] w-full touch-none cursor-crosshair select-none"
          role="img"
          aria-label="Signature drawing pad"
          aria-describedby={descriptionId}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={(event) => finish(event, true)}
          onPointerCancel={(event) => finish(event, false)}
          onLostPointerCapture={(event) => finish(event, false)}
        />
      </div>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button type="button" className="btn btn-outline min-h-9 px-3 text-xs" disabled={!strokes.length || drawing} onClick={() => onChange(strokes.slice(0, -1))}>
          <RotateCcw size={14} aria-hidden="true" /> Undo stroke
        </button>
        <button type="button" className="btn btn-outline min-h-9 px-3 text-xs" disabled={!strokes.length || drawing} onClick={() => onChange([])}>
          <Trash2 size={14} aria-hidden="true" /> Clear pad
        </button>
      </div>
    </>
  )
}
