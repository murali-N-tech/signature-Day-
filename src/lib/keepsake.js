import { inkColor } from './notes.js'
import { paintStrokes } from './signature.js'

const WIDTH = 1080
const HEIGHT = 1350
const serif = '"Fredoka", "Plus Jakarta Sans", Inter, sans-serif'
const sans = '"Plus Jakarta Sans", Inter, Arial, sans-serif'
const handwriting = '"Caveat", "Segoe Print", "Bradley Hand", "Dancing Script", cursive'
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null
const palette = { ivory: '#FFFDF7', forest: '#254EDB', sepia: '#1E2433', sage: '#EAF4FF', honey: '#FFE066', rose: '#FFE3EC' }

function graphemes(text) {
  return segmenter ? Array.from(segmenter.segment(text), ({ segment }) => segment) : Array.from(text)
}

function wrapText(context, text, width) {
  const lines = []
  for (const paragraph of text.split(/\r?\n/)) {
    let line = ''
    for (const word of paragraph.trim().split(/\s+/)) {
      const candidate = line ? line + ' ' + word : word
      if (context.measureText(candidate).width <= width) {
        line = candidate
        continue
      }
      if (line) lines.push(line)
      line = ''
      for (const part of graphemes(word)) {
        if (line && context.measureText(line + part).width > width) {
          lines.push(line)
          line = ''
        }
        line += part
      }
    }
    lines.push(line)
  }
  return lines
}

function fitLine(context, text, maxWidth, size, family, weight = '400') {
  context.font = weight + ' ' + size + 'px ' + family
  const measured = context.measureText(text).width
  if (measured > maxWidth) context.font = weight + ' ' + Math.floor(size * maxWidth / measured) + 'px ' + family
}

function fitParagraph(context, texts, width, height, sizes, family) {
  let layout
  for (const text of texts) {
    for (const size of sizes) {
      context.font = size + 'px ' + family
      const lines = wrapText(context, text, width)
      const lineHeight = Math.round(size * 1.16)
      layout = { lines, lineHeight }
      if (lines.length * lineHeight <= height) return layout
    }
  }
  return layout
}

function drawParagraph(context, texts, centerY, width, height, sizes, family) {
  const { lines, lineHeight } = fitParagraph(context, texts, width, height, sizes, family)
  const scale = Math.min(1, height / (lines.length * lineHeight))
  const startY = -(lines.length - 1) * lineHeight / 2

  context.save()
  context.translate(WIDTH / 2, centerY)
  context.scale(scale, scale)
  lines.forEach((line, index) => context.fillText(line, 0, startY + index * lineHeight))
  context.restore()
}

function drawFrame(context, site, batchLabel, note) {
  const background = context.createLinearGradient(0, 0, WIDTH, HEIGHT)
  background.addColorStop(0, palette.ivory)
  background.addColorStop(1, palette.sage)
  context.fillStyle = background
  context.fillRect(0, 0, WIDTH, HEIGHT)

  context.strokeStyle = palette.sepia
  context.lineWidth = 4
  context.strokeRect(48, 48, 984, 1254)

  context.fillStyle = palette.honey
  context.fillRect(66, 66, 948, 12)

  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillStyle = palette.forest
  fitLine(context, site.title, 860, 85, serif)
  context.fillText(site.title, WIDTH / 2, 150)
  context.fillStyle = palette.sepia
  fitLine(context, batchLabel.toUpperCase(), 860, 26, sans, '700')
  context.fillText(batchLabel.toUpperCase(), WIDTH / 2, 225)
  context.fillStyle = palette.honey
  context.fillRect(486, 258, 108, 4)

  const paper = context.createLinearGradient(90, 290, 990, 1160)
  paper.addColorStop(0, palette.ivory)
  paper.addColorStop(1, palette.rose)
  context.fillStyle = paper
  context.fillRect(90, 288, 900, 877)

  context.fillStyle = palette.forest
  if (note.recipientId) {
    const address = note.recipient ? 'To ' + note.recipient.fullName : 'For a classmate'
    fitLine(context, address, 780, 61, serif)
    context.fillText(address, WIDTH / 2, 352)
    if (note.recipient?.rollNumber) {
      const roll = 'Roll ' + note.recipient.rollNumber
      fitLine(context, roll, 780, 22, sans, '700')
      context.fillText(roll, WIDTH / 2, 405)
    }
  } else {
    context.font = '92px ' + serif
    context.fillText('“', WIDTH / 2, 345)
  }
  context.fillStyle = palette.sepia
  const texts = [note.message, note.message.replace(/\s+/g, ' ')]
  drawParagraph(context, texts, note.recipientId ? 617 : 587, 780, note.recipientId ? 355 : 408, [57, 51, 46, 40, 35, 30, 26], serif)

  const ink = inkColor(note.ink)
  if (note.signatureMode === 'draw') {
    paintStrokes(context, note.strokes, ink, { left: 234, top: 826, width: 612, height: 144 }, { fit: true, lineWidth: 6.5 })
  } else {
    context.fillStyle = ink
    context.font = '102px ' + handwriting
    const singleLineSize = Math.floor(760 * 102 / context.measureText(note.name).width)
    if (singleLineSize >= 58) {
      fitLine(context, note.name, 760, 102, handwriting)
      context.fillText(note.name, WIDTH / 2, 905)
    } else {
      drawParagraph(context, [note.name], 905, 760, 154, [62, 55, 50, 44, 38], handwriting)
    }
  }

  context.strokeStyle = palette.forest
  context.beginPath()
  context.moveTo(220, 1000)
  context.lineTo(860, 1000)
  context.stroke()

  context.fillStyle = palette.sepia
  fitLine(context, note.name, 780, 33, sans, '700')
  context.fillText(note.name, WIDTH / 2, 1053)
  const caption = site.chapters.find((chapter) => chapter.id === note.chapterId)?.title || (note.recipientId ? 'Class album' : 'Closing credits')
  context.fillStyle = palette.forest
  fitLine(context, caption, 780, 26, sans)
  context.fillText(caption, WIDTH / 2, 1105)

  if (site.college) {
    context.fillStyle = palette.forest
    fitLine(context, site.college, 870, 27, sans)
    context.fillText(site.college, WIDTH / 2, 1227)
  }
}

function nameSlug(name) {
  return name.toLowerCase().normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .slice(0, 52)
    .replace(/^-|-$/g, '')
}

export async function downloadKeepsake(site, batchLabel, note) {
  await Promise.allSettled([
    document.fonts.load('57px ' + serif, note.message),
    document.fonts.load('700 32px ' + sans, note.name),
    document.fonts.load('102px ' + handwriting, note.name),
  ])

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is unavailable.')
  drawFrame(context, site, batchLabel, note)

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('The keepsake could not be drawn.')

  const slug = nameSlug(note.name) || 'signature'
  const recipient = note.recipientId ? '-for-' + (nameSlug(note.recipient?.fullName || '') || note.recipientId) : ''
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'final-screening-' + slug + recipient + '.png'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}
