import { useState } from 'react'
import { Download } from 'lucide-react'
import { downloadKeepsake } from '../lib/keepsake.js'

export default function DownloadButton({ note, site, batchLabel, className = '' }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function download() {
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      await downloadKeepsake(site, batchLabel, note)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-2 rounded-sm text-left text-[0.79rem] leading-tight font-bold underline decoration-current/40 underline-offset-4 hover:decoration-current disabled:opacity-60 sm:text-sm"
        onClick={download}
        disabled={busy}
      >
        <Download size={15} className="shrink-0" aria-hidden="true" /> {busy ? 'Preparing PNG…' : 'Download keepsake'}
      </button>
      {failed && <p role="alert" className="text-xs text-error">The PNG couldn’t download. Try again.</p>}
    </div>
  )
}
