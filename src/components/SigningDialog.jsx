import { useId, useRef, useState } from 'react'
import { Check, HardDrive, PenLine, Sparkles, Type } from 'lucide-react'
import Dialog from './Dialog.jsx'
import SignaturePad, { TypedSignature } from './SignaturePad.jsx'
import { firstName } from '../lib/album.js'
import { INKS, MESSAGE_LIMIT, NAME_LIMIT, inkColor } from '../lib/notes.js'

const emptyDraft = {
  name: '',
  message: '',
  chapterId: '',
  signatureMode: 'draw',
  ink: INKS[0].id,
  strokes: [],
}

const quickPrompts = [
  'Best lab partner ever!',
  'Never forgetting our chai breaks ☕',
  'See you at the reunion!',
  'Keep shining always ✨',
]

function FieldError({ id, message }) {
  return message ? <p id={id} className="mt-1.5 text-sm font-semibold text-error">{message}</p> : null
}

export default function SigningDialog({ open, recipient, ...props }) {
  const [drafts, setDrafts] = useState(() => new Map())
  if (!open) return null

  const key = recipient?.id ?? 'batch'
  function setDraft(update) {
    setDrafts((previous) => {
      const next = new Map(previous)
      const value = update(previous.get(key) ?? emptyDraft)
      if (value === emptyDraft) next.delete(key)
      else next.set(key, value)
      return next
    })
  }

  return <SigningForm key={key} recipient={recipient} draft={drafts.get(key) ?? emptyDraft} setDraft={setDraft} {...props} />
}

function SigningForm({ recipient, draft, setDraft, opener, chapters, onClose, onSave }) {
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const submitInProgress = useRef(false)
  const nameRef = useRef(null)
  const messageRef = useRef(null)
  const drawModeRef = useRef(null)
  const storageErrorRef = useRef(null)
  const id = useId()

  function update(field, value, errorKey = field) {
    setDraft((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => ({ ...previous, [errorKey]: undefined, storage: undefined }))
  }

  function applyPrompt(prompt) {
    const current = draft.message.trim()
    const next = current ? `${current} ${prompt}` : prompt
    if (next.length <= MESSAGE_LIMIT) {
      update('message', next)
    }
    messageRef.current?.focus()
  }

  async function submit(event) {
    event.preventDefault()
    if (submitInProgress.current) return
    const name = draft.name.trim()
    const message = draft.message.trim()
    const problems = {}
    if (!name || name.length > NAME_LIMIT) problems.name = 'Enter a name or nickname of 1–40 characters.'
    if (!message || message.length > MESSAGE_LIMIT) problems.message = 'Enter a farewell message of 1–220 characters.'
    if (draft.signatureMode === 'draw' && !draft.strokes.length) {
      problems.signature = 'Draw a signature or switch to Type.'
    }
    setErrors(problems)

    if (problems.name || problems.message || problems.signature) {
      const firstInvalid = problems.name ? nameRef : problems.message ? messageRef : drawModeRef
      requestAnimationFrame(() => firstInvalid.current?.focus())
      return
    }

    submitInProgress.current = true
    setSaving(true)
    try {
      await onSave({ ...draft, name, message, recipientId: recipient?.id || '' })
      setDraft(() => emptyDraft)
    } catch {
      setErrors({ storage: 'Your note couldn’t be saved. Browser storage may be full or unavailable. Your draft is still here.' })
      requestAnimationFrame(() => storageErrorRef.current?.scrollIntoView({ block: 'nearest' }))
    } finally {
      submitInProgress.current = false
      setSaving(false)
    }
  }

  const isDraw = draft.signatureMode === 'draw'
  const ink = inkColor(draft.ink)
  const signatureInstructions = id + '-instructions'
  const signatureError = id + '-signature-error'

  return (
    <Dialog
      title={recipient ? 'Sign ' + firstName(recipient) + '’s page' : 'Sign the batch'}
      opener={opener}
      onClose={onClose}
      subtitle={recipient ? 'For ' + recipient.fullName + ' · Roll ' + recipient.rollNumber : 'Leave a farewell note & signature for the whole batch.'}
    >
      <form noValidate onSubmit={submit} className="px-4 py-5 sm:px-6">
        <fieldset disabled={saving} className="min-w-0 space-y-4">
          <legend className="sr-only">Farewell note</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor={id + '-name'} className="mb-1.5 block text-sm font-bold text-sepia">Name or nickname</label>
              <input
                id={id + '-name'}
                ref={nameRef}
                className="field min-h-11"
                type="text"
                autoComplete="nickname"
                required
                maxLength={NAME_LIMIT}
                placeholder="Your name or nickname"
                value={draft.name}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? id + '-name-error' : undefined}
                onChange={(event) => update('name', event.target.value)}
              />
              <FieldError id={id + '-name-error'} message={errors.name} />
            </div>
            <div className="min-w-0">
              <label htmlFor={id + '-chapter'} className="mb-1.5 block text-sm font-bold text-sepia">
                Chapter <span className="font-medium text-muted">(optional)</span>
              </label>
              <select id={id + '-chapter'} className="field min-h-11" value={draft.chapterId} onChange={(event) => update('chapterId', event.target.value)}>
                <option value="">Choose a chapter</option>
                {chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}
              </select>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor={id + '-message'} className="text-sm font-bold text-sepia">Farewell message</label>
              <span id={id + '-counter'} className="text-xs font-bold text-muted tabular-nums" aria-live="polite" aria-atomic="true">
                {draft.message.length} / {MESSAGE_LIMIT}
              </span>
            </div>
            <div className="mb-2 flex flex-wrap items-center gap-1.5" aria-label="Quick message ideas">
              <span className="inline-flex items-center gap-1 text-[0.7rem] font-extrabold text-forest uppercase">
                <Sparkles size={12} aria-hidden="true" /> Quick fill:
              </span>
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => applyPrompt(prompt)}
                  className="rounded-full border border-line bg-ivory px-2.5 py-1 text-[0.72rem] font-semibold text-sepia transition-colors hover:border-forest hover:bg-honey/50"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <textarea
              id={id + '-message'}
              ref={messageRef}
              className="field block min-h-22 resize-y"
              rows={2}
              required
              maxLength={MESSAGE_LIMIT}
              placeholder="Write an inside joke, memory, or wish..."
              value={draft.message}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={[id + '-counter', errors.message && id + '-message-error'].filter(Boolean).join(' ')}
              onChange={(event) => update('message', event.target.value)}
            />
            <FieldError id={id + '-message-error'} message={errors.message} />
          </div>

          <fieldset className="min-w-0">
            <legend className="mb-1.5 text-sm font-bold text-sepia">Your marker signature</legend>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <div className="inline-flex gap-1 rounded-xl border-2 border-line bg-sage/65 p-1" role="group" aria-label="Signature mode">
                <button
                  ref={drawModeRef}
                  type="button"
                  aria-pressed={isDraw}
                  aria-describedby={errors.signature ? signatureError : undefined}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border-2 border-transparent px-3 text-xs font-bold text-muted transition-all hover:text-sepia aria-pressed:border-sepia aria-pressed:bg-honey aria-pressed:text-sepia aria-pressed:shadow-[0_2px_0_#1e2433]"
                  onClick={() => update('signatureMode', 'draw', 'signature')}
                >
                  <PenLine size={14} aria-hidden="true" /> Draw
                </button>
                <button
                  type="button"
                  aria-pressed={!isDraw}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border-2 border-transparent px-3 text-xs font-bold text-muted transition-all hover:text-sepia aria-pressed:border-sepia aria-pressed:bg-honey aria-pressed:text-sepia aria-pressed:shadow-[0_2px_0_#1e2433]"
                  onClick={() => update('signatureMode', 'type', 'signature')}
                >
                  <Type size={14} aria-hidden="true" /> Type
                </button>
              </div>
              <fieldset className="flex flex-wrap items-center gap-0.5" aria-label="Marker ink color">
                <span className="mr-1.5 text-xs font-bold text-muted" aria-hidden="true">Marker</span>
                {INKS.map((swatch) => (
                  <label key={swatch.id} className="group flex size-10 cursor-pointer items-center justify-center rounded-full" title={swatch.label}>
                    <input type="radio" className="peer sr-only" name={id + '-ink'} value={swatch.id} checked={draft.ink === swatch.id} onChange={() => update('ink', swatch.id)} />
                    <span className="sr-only">{swatch.label}</span>
                    <span className="flex size-7 items-center justify-center rounded-full border-2 border-white text-white shadow-xs transition-transform group-hover:scale-110 peer-checked:scale-110 peer-checked:ring-2 peer-checked:ring-sepia peer-checked:ring-offset-2 peer-checked:ring-offset-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-forest" style={{ backgroundColor: swatch.color }} aria-hidden="true">
                      {draft.ink === swatch.id && <Check size={14} strokeWidth={3} />}
                    </span>
                  </label>
                ))}
              </fieldset>
            </div>

            <p id={signatureInstructions} className="mb-2 text-xs leading-relaxed font-medium text-muted">
              {isDraw ? 'Draw with a finger, stylus or mouse—or switch to Type.' : 'Your name appears in marker handwriting below.'}
            </p>
            {isDraw ? (
              <SignaturePad strokes={draft.strokes} ink={ink} onChange={(strokes) => update('strokes', strokes, 'signature')} descriptionId={signatureInstructions} />
            ) : (
              <div className="paper-surface flex min-h-28 items-center justify-center rounded-xl border-2 border-dashed border-forest/35 px-4 py-5 text-center" role="group" aria-label="Typed signature preview">
                {draft.name.trim()
                  ? <TypedSignature name={draft.name.trim()} ink={ink} className="text-[clamp(2.25rem,6vw,3.65rem)]" />
                  : <span className="text-sm font-medium text-muted">Enter your name above to preview your handwriting.</span>}
              </div>
            )}
            {errors.signature && <p role="alert" id={signatureError} className="mt-1.5 text-sm font-semibold text-error">{errors.signature}</p>}
          </fieldset>

          {errors.storage && (
            <p ref={storageErrorRef} className="rounded-xl border-2 border-error/45 bg-rose/40 px-3 py-2.5 text-sm font-semibold text-error" role="alert">{errors.storage}</p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-line pt-4">
            <p className="flex items-center gap-2 text-xs font-medium text-muted">
              <HardDrive size={15} className="text-forest" aria-hidden="true" /> Saved locally in this browser
            </p>
            <button type="submit" className="btn btn-primary">
              <Check size={17} aria-hidden="true" /> {saving ? 'Saving…' : recipient ? 'Save note' : 'Add to wall'}
            </button>
          </div>
        </fieldset>
      </form>
    </Dialog>
  )
}
