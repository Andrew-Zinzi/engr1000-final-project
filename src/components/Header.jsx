import { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronDown, FolderGit2, Menu, X } from 'lucide-react'
import { NAV_LINKS, PROJECT } from '../data/projectData'
import { Panel, StatusBadge } from './ui/Blueprint'

function NavBar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')

  // highlight the section currently in view
  useEffect(() => {
    const els = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-neon/15 bg-navy-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3 font-mono text-sm tracking-widest text-ink">
          <span className="grid h-8 w-8 place-items-center border border-neon/60 text-neon">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M3 20c5 0 7-3 9-8s5-8 9-7" />
              <circle cx="8" cy="18" r="0.9" fill="currentColor" />
              <circle cx="12" cy="13" r="0.8" fill="currentColor" />
              <circle cx="15.5" cy="8" r="0.7" fill="currentColor" />
            </svg>
          </span>
          <span className="hidden sm:inline">
            ENGR-1000 <span className="text-neon">//</span> OCTOPUS
          </span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className={`group flex items-center gap-1.5 whitespace-nowrap px-3 py-2 font-mono text-[11px] tracking-[0.15em] uppercase transition-colors ${
                  active === l.id ? 'text-neon' : 'text-muted hover:text-ink'
                }`}
              >
                <span className={active === l.id ? 'text-neon' : 'text-neon/40 group-hover:text-neon/70'}>{l.code}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a href={PROJECT.repoUrl} target="_blank" rel="noreferrer" className="btn-bp hidden px-3 sm:inline-flex">
            <FolderGit2 size={14} /> Repo
          </a>
          <button
            className="btn-bp px-2.5 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {open && (
        <ul className="border-t border-neon/15 bg-navy-950 px-4 py-3 lg:hidden">
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 border-b border-dashed border-neon/10 py-3 font-mono text-xs tracking-[0.15em] text-ink uppercase"
              >
                <span className="text-neon">{l.code}</span> {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </nav>
  )
}

/** CAD drawing title block. */
function TitleBlock() {
  const cells = [
    ['Project ID', PROJECT.id, 'col-span-2'],
    ['Rev', PROJECT.revision],
    ['Course', 'ENGR1000'],
    ['Term', PROJECT.term],
    ['Group', PROJECT.group],
    ['Joint Limit', '±25° / seg', '', true],
    ['Actuation', 'Wires, by hand'],
    ['Sheet', '01 / 07'],
  ]
  return (
    <Panel label="Title Block" className="p-0">
      <div className="border-b border-neon/20 p-5">
        <div className="label-mono mb-2 text-muted">Drawing Title</div>
        <div className="font-mono text-lg leading-snug text-ink">
          OCTOPUS TENTACLE — <span className="text-neon">WIRE-DRIVEN, 15 SEGMENTS</span>
        </div>
      </div>
      <div className="grid grid-cols-3">
        {cells.map(([k, v, span = '', hl]) => (
          <div key={k} className={`border-r border-b border-neon/15 p-3 [&:nth-child(3n+2)]:border-r-0 ${span}`}>
            <div className="font-mono text-[9px] tracking-[0.2em] text-muted uppercase">{k}</div>
            <div className={`mt-1 font-mono text-sm ${hl ? 'text-neon' : 'text-ink'}`}>{v}</div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3 p-4">
        <div className="font-mono text-[9px] tracking-[0.2em] text-muted uppercase">Status</div>
        <StatusBadge live>{PROJECT.status}</StatusBadge>
      </div>
    </Panel>
  )
}

export default function Header() {
  return (
    <header id="top" className="relative overflow-hidden pt-16">
      <NavBar />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:px-8 lg:pt-24">
        <div>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <StatusBadge live>{PROJECT.status}</StatusBadge>
            <StatusBadge tone="muted">{PROJECT.id}</StatusBadge>
          </div>

          <p className="label-mono mb-4">{PROJECT.course}</p>
          <h1 className="text-4xl leading-[1.05] font-bold text-ink sm:text-5xl lg:text-6xl">
            Articulating <br className="hidden sm:block" />
            Octopus Tentacle<span className="text-neon">_</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            A 3D-printed tentacle of <span className="text-ink">15 segments</span> that emulates the spiraling grasp
            of an octopus. It is worked by hand with two
            metal wires that run along both sides. Every segment bends up to{' '}
            <span className="font-mono text-neon">±25°</span>, so the whole arm can curl up to{' '}
            <span className="font-mono text-neon">±375°</span>.
          </p>
          <p className="mt-4 text-sm text-muted">
            {PROJECT.school} · Faculty Advisor: <span className="text-ink">{PROJECT.advisor}</span>
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#simulator" className="btn-bp-solid">
              Launch Simulator <ArrowUpRight size={14} />
            </a>
            <a href={PROJECT.repoUrl} target="_blank" rel="noreferrer" className="btn-bp">
              <FolderGit2 size={14} /> {PROJECT.repoName}
            </a>
          </div>

          <dl className="mt-12 grid max-w-xl grid-cols-3 border-t border-neon/20">
            {[
              ['±25°', 'Per segment'],
              ['15', 'Segments'],
              ['2', 'Wires'],
            ].map(([v, k]) => (
              <div key={k} className="border-r border-neon/15 pt-4 pr-4 last:border-r-0 [&:not(:first-child)]:pl-4">
                <dt className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">{k}</dt>
                <dd className="mt-1 font-mono text-2xl text-neon">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <TitleBlock />
      </div>

      <a
        href="#simulator"
        aria-label="Scroll to simulator"
        className="mx-auto mb-4 flex w-max flex-col items-center gap-1 font-mono text-[10px] tracking-[0.25em] text-muted uppercase hover:text-neon"
      >
        Scroll
        <ChevronDown size={16} className="animate-bounce" />
      </a>
    </header>
  )
}
