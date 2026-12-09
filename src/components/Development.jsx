import { ArrowRight, Check } from 'lucide-react'
import { FUTURE, LEARNED, SPEC_CARDS, STAGES } from '../data/projectData'
import Gallery from './Gallery'
import Icon from './ui/Icon'
import { Panel, Section } from './ui/Blueprint'

function NoteList({ label, title, items, icon: Ico }) {
  return (
    <Panel label={label} className="p-6">
      <h3 className="mb-4 text-lg text-ink">{title}</h3>
      <ul className="space-y-3">
        {items.map((t) => (
          <li key={t} className="flex gap-3 text-sm leading-relaxed text-muted">
            <Ico size={16} className="mt-1 shrink-0 text-neon" aria-hidden /> {t}
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export default function Development() {
  return (
    <Section
      id="development"
      code="06"
      kicker="Stages of Project Development"
      title="From Concept to Prototype"
      intro="How we went from market research to a working, hand-pulled prototype, what went wrong along the way, and what we would build next."
    >
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {SPEC_CARDS.map((c) => (
          <Panel key={c.label} className="p-4">
            <Icon name={c.icon} size={18} strokeWidth={1.5} className="mb-3 text-neon" />
            <div className="font-mono text-[10px] tracking-[0.15em] text-muted uppercase">{c.label}</div>
            <div className="mt-1 flex items-baseline gap-1 font-mono">
              <span className="text-3xl text-ink">{c.value}</span>
              <span className="text-sm text-muted">{c.unit}</span>
            </div>
            <div className="mt-1 text-xs text-muted">{c.note}</div>
          </Panel>
        ))}
      </div>

      <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {STAGES.map((s, i) => (
          <Panel key={s.title} as="li" label={`Stage ${i + 1}`} className="p-6">
            <h3 className="mb-2 text-base text-ink">{s.title}</h3>
            <p className="text-sm leading-relaxed text-muted">{s.body}</p>
          </Panel>
        ))}
      </ol>

      <Gallery />

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <NoteList label="Lessons" title="What We Learned" items={LEARNED} icon={Check} />
        <NoteList label="Next Revision" title="Future Improvements" items={FUTURE} icon={ArrowRight} />
      </div>
    </Section>
  )
}
