import { useId, useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'

const focusable = 'button, [href], input, select, textarea, video[controls], [tabindex]'

export default function Dialog({ title, subtitle, opener, onClose, onKeyDown, className = 'max-w-2xl', children }) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const trigger = opener ?? document.activeElement
    dialog.showModal()
    dialog.querySelector('[data-dialog-focus]')?.focus({ preventScroll: true })

    return () => {
      dialog.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [opener])

  function handleKeyDown(event) {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.key !== 'Tab') return

    const controls = Array.from(dialogRef.current.querySelectorAll(focusable)).filter((element) => (
      element.tabIndex >= 0 && !element.matches(':disabled, [hidden]') && element.getClientRects().length > 0
    ))
    const first = controls[0]
    const last = controls.at(-1)

    if (event.shiftKey && event.target === first && last) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && event.target === last && first && last.tagName !== 'VIDEO') {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={subtitle ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={handleKeyDown}
      className={'screening-dialog fixed inset-0 m-auto w-[calc(100%-1.5rem)] overflow-hidden rounded-3xl border-2 border-sepia bg-paper text-sepia ' + className}
    >
      <div className="flex max-h-[inherit] flex-col">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b-2 border-line bg-sage/85 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="font-editorial text-2xl leading-tight font-semibold text-sepia [overflow-wrap:anywhere] sm:text-3xl">{title}</h2>
            {subtitle && <p id={descriptionId} className="mt-1 text-sm font-medium text-muted [overflow-wrap:anywhere]">{subtitle}</p>}
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </dialog>
  )
}
