import { useEffect, useState } from 'react'
import { PenLine, Sparkles } from 'lucide-react'

const links = [
  { id: 'album', label: 'Class Album' },
  { id: 'memories', label: 'Memories' },
  { id: 'credits', label: 'Signature Wall' },
]

export default function Header({ title, onSign }) {
  const [active, setActive] = useState('album')

  useEffect(() => {
    const sections = links.map(({ id }) => document.getElementById(id)).filter(Boolean)
    const observer = new IntersectionObserver((entries) => {
      const section = entries.find((entry) => entry.isIntersecting)
      if (section) setActive(section.target.id)
    }, { rootMargin: '-24% 0px -62% 0px' })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <header className="sticky top-0 z-20 border-b-2 border-line bg-ivory/92 backdrop-blur-md">
      <div className="layout-shell grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 py-2 md:min-h-18 md:grid-cols-[1fr_auto_1fr] md:gap-x-5">
        <a href="#album" className="group flex min-h-11 w-fit items-center gap-2.5 rounded-xl text-sepia" onClick={() => setActive('album')}>
          <span className="hidden size-9 shrink-0 -rotate-3 items-center justify-center rounded-xl border-2 border-sepia bg-honey text-sepia shadow-[0_2px_0_#1e2433] transition-transform group-hover:rotate-3 min-[350px]:inline-flex" aria-hidden="true">
            <Sparkles size={18} />
          </span>
          <span className="flex flex-col">
            <span className="font-editorial text-[clamp(1.15rem,4vw,1.5rem)] leading-none font-semibold text-sepia">{title}</span>
            <span className="mt-0.5 hidden text-[0.65rem] font-extrabold tracking-[0.12em] text-forest uppercase sm:block">Signature Day</span>
          </span>
        </a>
        <nav aria-label="Main navigation" className="order-last col-span-2 mt-1.5 flex gap-1.5 overflow-x-auto pb-0.5 md:order-none md:col-span-1 md:mt-0 md:gap-2 md:pb-0">
          {links.map(({ id, label }) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={active === id ? 'location' : undefined}
              onClick={() => setActive(id)}
              className="inline-flex min-h-10 shrink-0 items-center rounded-full border-2 border-transparent px-3.5 text-xs font-bold text-muted transition-all hover:bg-sage hover:text-sepia aria-[current=location]:border-sepia aria-[current=location]:bg-honey aria-[current=location]:text-sepia aria-[current=location]:shadow-[0_2px_0_#1e2433] sm:text-sm"
            >
              {label}
            </a>
          ))}
        </nav>
        <button type="button" className="btn btn-primary justify-self-end gap-1.5 px-3 text-xs sm:gap-2 sm:px-4 sm:text-sm" onClick={onSign}>
          <PenLine size={15} className="shrink-0" aria-hidden="true" />
          Sign the batch
        </button>
      </div>
    </header>
  )
}
