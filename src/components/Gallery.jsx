import { useEffect, useState } from 'react'
import { Camera, ChevronLeft, ChevronRight, Maximize2, Video, X } from 'lucide-react'
import { GALLERY } from '../data/projectData'
import { Panel } from './ui/Blueprint'

function Lightbox({ items, index, onClose, onNav }) {
  const g = items[index]

  // lock page scroll while open
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNav(1)
      if (e.key === 'ArrowLeft') onNav(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onNav])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Figure ${g.fig}: ${g.caption}`}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/95 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <figure className="relative flex max-h-full w-full max-w-5xl flex-col" onClick={(e) => e.stopPropagation()}>
        <div className={`flex min-h-0 items-center justify-center border border-neon/30 ${g.light ? 'bg-white' : 'bg-navy-900'}`}>
          {g.type === 'video' ? (
            <video src={g.src} className="max-h-[78vh] w-auto" controls autoPlay playsInline />
          ) : (
            <img src={g.src} alt={g.caption} className="max-h-[78vh] w-auto object-contain" />
          )}
        </div>
        <figcaption className="mt-3 flex items-center justify-between gap-4 font-mono text-xs text-ink">
          <span>
            <span className="text-neon">FIG {g.fig}</span> — {g.caption}
          </span>
          <span className="shrink-0 text-muted">
            {index + 1} / {items.length}
          </span>
        </figcaption>
        <button onClick={onClose} className="btn-bp absolute -top-2 right-0 -translate-y-full px-2.5" aria-label="Close">
          <X size={16} />
        </button>
        {items.length > 1 && (
          <>
            <button
              onClick={() => onNav(-1)}
              className="btn-bp absolute top-1/2 left-2 -translate-y-1/2 bg-navy-950/80 px-2"
              aria-label="Previous image"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => onNav(1)}
              className="btn-bp absolute top-1/2 right-2 -translate-y-1/2 bg-navy-950/80 px-2"
              aria-label="Next image"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
      </figure>
    </div>
  )
}

export default function Gallery() {
  const [open, setOpen] = useState(null)
  const viewable = GALLERY.filter((g) => g.src)
  const nav = (d) => setOpen((i) => (i + d + viewable.length) % viewable.length)

  return (
    <Panel label={`Figs ${GALLERY[0].fig} – ${GALLERY[GALLERY.length - 1].fig} · Design & Prototype Media`} className="mt-10 p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-base text-ink">Design & Prototype Gallery</h3>
          <p className="mt-1 text-sm text-muted">Click any image to view it full size.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GALLERY.map((g) => {
          const vi = viewable.indexOf(g)
          return (
            <figure key={g.fig} className="flex flex-col">
              {g.src ? (
                <button
                  onClick={() => setOpen(vi)}
                  className={`group relative aspect-[4/3] overflow-hidden border border-neon/25 transition-colors hover:border-neon ${
                    g.light ? 'bg-white' : 'bg-navy-950'
                  }`}
                  aria-label={`Enlarge figure ${g.fig}: ${g.caption}`}
                >
                  {g.type === 'video' ? (
                    <video src={g.src} className="h-full w-full object-contain" muted playsInline />
                  ) : (
                    <img src={g.src} alt={g.caption} className="h-full w-full object-contain p-2" loading="lazy" />
                  )}
                  <span className="absolute top-2 right-2 grid h-7 w-7 place-items-center bg-navy-950/80 text-neon opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 size={14} />
                  </span>
                </button>
              ) : (
                <div className="hatch flex aspect-[4/3] flex-col items-center justify-center gap-1.5 border border-dashed border-neon/30 text-center">
                  {g.type === 'video' ? <Video size={22} className="text-neon/70" /> : <Camera size={22} className="text-neon/70" />}
                  <span className="font-mono text-[9px] tracking-[0.15em] text-muted uppercase">{g.type === 'video' ? 'Video' : 'Photo'} pending</span>
                </div>
              )}
              <figcaption className="mt-2 text-xs leading-snug text-muted">
                <span className="font-mono text-neon">FIG {g.fig}</span> — {g.caption}
              </figcaption>
            </figure>
          )
        })}
      </div>
      {open !== null && <Lightbox items={viewable} index={open} onClose={() => setOpen(null)} onNav={nav} />}
    </Panel>
  )
}
