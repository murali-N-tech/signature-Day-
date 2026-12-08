import Dialog from './Dialog.jsx'
import Portrait from './Portrait.jsx'

export default function ClassPortrait({ roster, opener, onClose, onSelect }) {
  return (
    <Dialog title="All 72 classmates" subtitle="Tap any Polaroid to jump right to their page." opener={opener} onClose={onClose} className="max-w-6xl">
      <ul aria-label="Class portrait contact sheet" className="grid grid-cols-4 gap-2.5 bg-ivory/60 p-3 sm:grid-cols-6 sm:gap-3 sm:p-5 md:grid-cols-8 xl:grid-cols-12">
        {roster.map((classmate, index) => (
          <li key={classmate.id} className="min-w-0">
            <button
              type="button"
              className="block w-full rounded-xl border-2 border-line bg-paper p-1 text-sepia shadow-xs transition-all hover:-translate-y-0.5 hover:border-forest hover:bg-honey/45 hover:shadow-[0_3px_0_#254edb]"
              aria-label={classmate.fullName + ', roll number ' + classmate.rollNumber}
              title={classmate.fullName}
              onClick={() => onSelect(classmate.id)}
            >
              <Portrait classmate={classmate} eager={index < 12} compact />
              <span className="block py-1 text-center text-[0.66rem] leading-tight font-extrabold text-forest tabular-nums [overflow-wrap:anywhere]">#{classmate.rollNumber}</span>
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  )
}
