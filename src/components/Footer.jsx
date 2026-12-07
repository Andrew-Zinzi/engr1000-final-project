import { ArrowUp } from 'lucide-react'
import { PROJECT } from '../data/projectData'

export default function Footer() {
  const cells = [
    ['Drawn By', 'ENGR 1000 Team'],
    ['Project', PROJECT.id],
    ['Rev', PROJECT.revision],
    ['Term', PROJECT.term],
  ]
  return (
    <footer className="border-t border-neon/20 bg-navy-950/90">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 border border-neon/20 md:grid-cols-5">
          {cells.map(([k, v]) => (
            <div key={k} className="border-r border-b border-neon/15 p-4 md:border-b-0">
              <div className="font-mono text-[9px] tracking-[0.2em] text-muted uppercase">{k}</div>
              <div className="mt-1 font-mono text-sm text-ink">{v}</div>
            </div>
          ))}
          <a
            href="#top"
            className="col-span-2 flex items-center justify-center gap-2 p-4 font-mono text-xs tracking-[0.2em] text-neon uppercase hover:bg-neon/5 md:col-span-1"
          >
            <ArrowUp size={14} /> Back to top
          </a>
        </div>
        <p className="mt-6 text-center font-mono text-[10px] tracking-[0.15em] text-muted uppercase">
          {PROJECT.course} · Built with React, Vite & Tailwind CSS · Sheet 07 / 07
        </p>
      </div>
    </footer>
  )
}
