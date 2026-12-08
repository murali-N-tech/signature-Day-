export const STORAGE_KEY = 'final-screening.notes.v1'
export const NAME_LIMIT = 40
export const MESSAGE_LIMIT = 220

export const INKS = [
  { id: 'indigo', label: 'Varsity Blue', color: '#254EDB' },
  { id: 'berry', label: 'Berry Pink', color: '#E11D6D' },
  { id: 'umber', label: 'Coral Orange', color: '#EA580C' },
  { id: 'forest', label: 'Campus Teal', color: '#0F766E' },
  { id: 'purple', label: 'Grape Violet', color: '#7C3AED' },
  { id: 'charcoal', label: 'Sharpie Black', color: '#1E2433' },
]

export function inkColor(id) {
  return (INKS.find((ink) => ink.id === id) ?? INKS[0]).color
}

function cleanStroke(stroke) {
  if (!Array.isArray(stroke)) return []
  return stroke.filter((point) => (
    Array.isArray(point) && point.length === 2 &&
    point.every((value) => Number.isFinite(value) && value >= 0 && value <= 1)
  ))
}

function cleanNote(value) {
  if (!value || typeof value !== 'object') return null

  const { id, createdAt, signatureMode, ink, recipientId } = value
  const name = typeof value.name === 'string' ? value.name.trim() : ''
  const message = typeof value.message === 'string' ? value.message.trim() : ''
  if (
    typeof id !== 'string' || !/^[\w-]{1,100}$/.test(id) ||
    typeof createdAt !== 'string' || !Number.isFinite(Date.parse(createdAt)) ||
    !name || name.length > NAME_LIMIT || !message || message.length > MESSAGE_LIMIT ||
    (signatureMode !== 'type' && signatureMode !== 'draw')
  ) return null

  const strokes = signatureMode === 'draw' && Array.isArray(value.strokes)
    ? value.strokes.map(cleanStroke).filter((stroke) => stroke.length > 0)
    : []
  if (signatureMode === 'draw' && strokes.length === 0) return null

  return {
    id,
    name,
    message,
    recipientId: typeof recipientId === 'string' && /^[\w-]{1,100}$/.test(recipientId) ? recipientId : '',
    chapterId: typeof value.chapterId === 'string' ? value.chapterId : '',
    signatureMode,
    ink: INKS.some((swatch) => swatch.id === ink) ? ink : INKS[0].id,
    strokes,
    createdAt,
  }
}

export function parseNotes(raw) {
  try {
    const values = JSON.parse(raw)
    if (!Array.isArray(values)) return []
    const sorted = values.map(cleanNote).filter(Boolean)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    const seen = new Set()
    return sorted.filter((note) => {
      if (seen.has(note.id)) return false
      seen.add(note.id)
      return true
    })
  } catch {
    return []
  }
}

export function readNotes() {
  try {
    return parseNotes(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return []
  }
}

function uniqueNoteId() {
  return globalThis.crypto?.randomUUID?.()
    ?? `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

export async function saveNote(draft) {
  const note = cleanNote({
    ...draft,
    id: uniqueNoteId(),
    createdAt: new Date().toISOString(),
  })
  if (!note) throw new Error('The note could not be saved.')

  const write = () => {
    const storage = window.localStorage
    const notes = [note, ...parseNotes(storage.getItem(STORAGE_KEY))]
    storage.setItem(STORAGE_KEY, JSON.stringify(notes))
    return notes
  }

  const notes = navigator.locks ? await navigator.locks.request(STORAGE_KEY, write) : write()
  return { note, notes }
}
