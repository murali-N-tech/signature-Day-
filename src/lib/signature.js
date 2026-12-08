export const SIGNATURE_RATIO = 3

function fittedBounds(strokes, box) {
  let left = SIGNATURE_RATIO
  let right = 0
  let top = 1
  let bottom = 0

  for (const stroke of strokes) {
    for (const [x, y] of stroke) {
      left = Math.min(left, x * SIGNATURE_RATIO)
      right = Math.max(right, x * SIGNATURE_RATIO)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
  }

  const scale = Math.min(
    box.width / Math.max(right - left, 0.25),
    box.height / Math.max(bottom - top, 0.25),
  )

  return {
    left: box.left + box.width / 2 - ((left + right) / 2) * scale,
    top: box.top + box.height / 2 - ((top + bottom) / 2) * scale,
    width: SIGNATURE_RATIO * scale,
    height: scale,
  }
}

export function paintStrokes(context, strokes, ink, box, { fit = false, lineWidth = 2.6 } = {}) {
  if (!strokes.length) return
  const bounds = fit ? fittedBounds(strokes, box) : box
  const x = (point) => bounds.left + point[0] * bounds.width
  const y = (point) => bounds.top + point[1] * bounds.height

  context.save()
  context.strokeStyle = ink
  context.fillStyle = ink
  context.lineWidth = lineWidth
  context.lineCap = 'round'
  context.lineJoin = 'round'

  for (const stroke of strokes) {
    if (!stroke.length) continue
    const start = stroke[0]
    context.beginPath()
    if (stroke.length === 1) {
      context.arc(x(start), y(start), lineWidth / 2, 0, 2 * Math.PI)
      context.fill()
      continue
    }
    context.moveTo(x(start), y(start))
    for (let i = 1; i < stroke.length - 1; i += 1) {
      const point = stroke[i]
      const next = stroke[i + 1]
      context.quadraticCurveTo(x(point), y(point), (x(point) + x(next)) / 2, (y(point) + y(next)) / 2)
    }
    const last = stroke.at(-1)
    context.lineTo(x(last), y(last))
    context.stroke()
  }

  context.restore()
}

export function prepareCanvas(canvas) {
  const { width, height } = canvas.getBoundingClientRect()
  if (!width || !height) return null
  const ratio = window.devicePixelRatio || 1
  const pixelWidth = Math.max(1, Math.round(width * ratio))
  const pixelHeight = Math.max(1, Math.round(height * ratio))

  if (canvas.width !== pixelWidth) canvas.width = pixelWidth
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight

  const context = canvas.getContext('2d')
  if (!context) return null
  context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0)
  context.clearRect(0, 0, width, height)
  return { context, width, height }
}
