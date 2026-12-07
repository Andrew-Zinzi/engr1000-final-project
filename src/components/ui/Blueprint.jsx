/* Reusable blueprint / CAD-drawing primitives. */

export function RegMarks() {
  return (
    <>
      <span aria-hidden className="reg-mark reg-tl" />
      <span aria-hidden className="reg-mark reg-tr" />
      <span aria-hidden className="reg-mark reg-bl" />
      <span aria-hidden className="reg-mark reg-br" />
    </>
  )
}

/** Thin-bordered frame with corner crosshairs and an optional tab label. */
export function Panel({ label, className = '', children, as: Tag = 'div', ...rest }) {
  return (
    <Tag className={`bp-panel ${className}`} {...rest}>
      <RegMarks />
      {label && (
        <div className="absolute -top-2.5 left-4 bg-navy-950 px-2 font-mono text-[10px] tracking-[0.2em] text-neon/80 uppercase">
          {label}
        </div>
      )}
      {children}
    </Tag>
  )
}

/** Section heading styled like a drawing sheet header, with a dimension rule. */
export function SectionHeader({ code, title, kicker, children }) {
  return (
    <header className="mb-12">
      <div className="label-mono mb-3 flex items-center gap-3">
        <span className="border border-neon/50 px-1.5 py-0.5">SEC {code}</span>
        <span className="text-muted">{kicker}</span>
      </div>
      <h2 className="text-3xl font-semibold text-ink sm:text-4xl">{title}</h2>
      {/* dimension line */}
      <div aria-hidden className="relative mt-5 h-3 max-w-xl">
        <div className="absolute top-1/2 right-0 left-0 h-px bg-neon/40" />
        <div className="absolute top-0 left-0 h-3 w-px bg-neon/70" />
        <div className="absolute top-0 right-0 h-3 w-px bg-neon/70" />
        {[25, 50, 75].map((p) => (
          <div key={p} className="absolute top-1/2 h-1.5 w-px -translate-y-1/2 bg-neon/40" style={{ left: `${p}%` }} />
        ))}
      </div>
      {children && <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted">{children}</p>}
    </header>
  )
}

export function Section({ id, code, title, kicker, intro, children, className = '' }) {
  return (
    <section id={id} className={`scroll-mt-20 py-20 sm:py-24 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader code={code} title={title} kicker={kicker}>
          {intro}
        </SectionHeader>
        {children}
      </div>
    </section>
  )
}

/** Small status pill with optional pulsing indicator. */
export function StatusBadge({ children, live = false, tone = 'neon' }) {
  const tones = {
    neon: 'border-neon/50 text-neon bg-neon/5',
    warn: 'border-warn/50 text-warn bg-warn/5',
    muted: 'border-muted/40 text-muted bg-transparent',
  }
  return (
    <span className={`inline-flex items-center gap-2 border px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] uppercase ${tones[tone]}`}>
      {live && <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-neon" />}
      {children}
    </span>
  )
}

/** Key/value line used in spec lists. */
export function SpecRow({ k, v }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-neon/15 py-2 text-sm last:border-b-0">
      <span className="font-mono text-[11px] tracking-wider text-muted uppercase">{k}</span>
      <span className="text-right font-mono text-ink">{v}</span>
    </div>
  )
}
