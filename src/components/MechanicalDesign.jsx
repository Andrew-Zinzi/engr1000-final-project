import { ACTUATION_MODES, ARM_REGIONS, MATERIALS } from '../data/projectData'
import Icon from './ui/Icon'
import { Panel, Section, SpecRow } from './ui/Blueprint'

/** Section A–A: cross-section through a mid-segment. */
function CrossSection() {
  const mono = { fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fill: 'rgb(143 163 196)' }
  return (
    <svg viewBox="0 0 420 320" className="h-auto w-full" role="img" aria-label="Cross-section A-A of a mid segment showing dorsal and ventral chambers, the TPU spine and tendon lumens">
      <defs>
        <pattern id="xs-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgb(100 255 218 / 0.35)" strokeWidth="1" />
        </pattern>
      </defs>
      {/* centre marks */}
      <g stroke="rgb(143 163 196 / 0.4)" strokeDasharray="10 3 2 3">
        <line x1="210" y1="20" x2="210" y2="300" />
        <line x1="60" y1="160" x2="360" y2="160" />
      </g>
      {/* outer silicone body (cut face) */}
      <circle cx="210" cy="160" r="110" fill="url(#xs-hatch)" stroke="#64ffda" strokeWidth="1.5" />
      {/* dorsal chamber A */}
      <path d="M140,140 A72,72 0 0 1 280,140 L262,140 A54,54 0 0 0 158,140 Z" fill="#d0852a" fillOpacity="0.35" stroke="#d0852a" />
      {/* ventral chamber B */}
      <path d="M140,180 A72,72 0 0 0 280,180 L262,180 A54,54 0 0 1 158,180 Z" fill="#1fb39a" fillOpacity="0.35" stroke="#1fb39a" />
      {/* TPU strain-limiting spine */}
      <rect x="120" y="152" width="180" height="16" fill="#0a192f" stroke="#e6f1ff" strokeOpacity="0.8" />
      {/* tendon lumens */}
      <circle cx="210" cy="84" r="6" fill="#0a192f" stroke="#00f0ff" />
      <circle cx="210" cy="236" r="6" fill="#0a192f" stroke="#00f0ff" />

      {/* leaders */}
      <g stroke="rgb(143 163 196 / 0.8)" fill="none">
        <polyline points="210,104 300,40 340,40" />
        <polyline points="270,180 330,230 360,230" />
        <polyline points="300,152 340,126 368,126" />
        <polyline points="204,84 120,30 80,30" />
        <polyline points="118,220 70,270 40,270" />
      </g>
      <text x="342" y="44" {...mono}>CH-A</text>
      <text x="362" y="234" {...mono}>CH-B</text>
      <text x="322" y="120" {...mono}>TPU SPINE</text>
      <text x="22" y="26" {...mono}>TENDON LUMEN</text>
      <text x="10" y="284" {...mono}>ECOFLEX BODY</text>

      {/* diameter dimension */}
      <g stroke="#00f0ff" strokeWidth="1">
        <line x1="100" y1="300" x2="320" y2="300" />
        <line x1="100" y1="292" x2="100" y2="308" />
        <line x1="320" y1="292" x2="320" y2="308" />
      </g>
      <text x="210" y="316" textAnchor="middle" {...mono} fill="#00f0ff">Ø 40 mm (PLACEHOLDER)</text>
      <text x="410" y="16" textAnchor="end" {...mono}>SECTION A–A · 2:1</text>
    </svg>
  )
}

export default function MechanicalDesign() {
  return (
    <Section
      id="mechanical"
      code="04"
      kicker="Mechanical Design & Actuation"
      title="Anatomy of the Arm"
      intro="The arm is cast as one continuous silicone body in a 3-part PLA mold, then bonded to a rigid printed base. Three functional zones run from root to tip."
    >
      {/* segment breakdown */}
      <div className="grid gap-6 md:grid-cols-3">
        {Object.values(ARM_REGIONS).map((r) => (
          <Panel key={r.key} label={`${r.partNo} · Detail ${r.tag}`} className="flex flex-col p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-neon font-mono text-neon">{r.tag}</span>
              <h3 className="text-base leading-tight text-ink">{r.name}</h3>
            </div>
            <p className="mb-4 flex-1 text-sm leading-relaxed text-muted">{r.summary}</p>
            <div>
              {r.specs.slice(0, 3).map(([k, v]) => (
                <SpecRow key={k} k={k} v={v} />
              ))}
            </div>
          </Panel>
        ))}
      </div>

      {/* actuation + cross-section */}
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Panel label="Fig 4.1 — Section A–A" className="p-4 sm:p-6">
          <CrossSection />
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-muted">
            Pressurising <span className="text-series-b">CH-A</span> lengthens the dorsal face → arm bends ventrally (−θ).
            Pressurising <span className="text-series-a">CH-B</span> lengthens the ventral face → arm bends dorsally (+θ).
          </p>
        </Panel>

        <div className="grid gap-6">
          {ACTUATION_MODES.map((m) => (
            <Panel key={m.title} className="p-5">
              <div className="flex gap-4">
                <Icon name={m.icon} size={22} strokeWidth={1.5} className="mt-0.5 shrink-0 text-neon" />
                <div className="flex-1">
                  <h3 className="mb-1.5 text-base text-ink">{m.title}</h3>
                  <p className="text-sm leading-relaxed text-muted">{m.body}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.stats.map(([k, v]) => (
                      <span key={k} className="border border-neon/20 px-2 py-1 font-mono text-[10px] tracking-wider text-muted uppercase">
                        {k}: <span className="text-ink">{v}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      </div>

      {/* materials */}
      <Panel label="Table 4.1 — Material Schedule" className="mt-10 overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-neon/25 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              <th className="p-4 font-medium">Material</th>
              <th className="p-4 font-medium">Role</th>
              <th className="p-4 font-medium">Shore</th>
              <th className="p-4 font-medium">Elongation @ Break</th>
              <th className="p-4 font-medium">Note</th>
            </tr>
          </thead>
          <tbody>
            {MATERIALS.map((m) => (
              <tr key={m.name} className="border-b border-dashed border-neon/10 last:border-0">
                <td className="p-4 font-mono text-xs text-neon">{m.name}</td>
                <td className="p-4 text-ink">{m.role}</td>
                <td className="p-4 font-mono text-xs text-ink">{m.shore}</td>
                <td className="p-4 font-mono text-xs text-ink">{m.elong}</td>
                <td className="p-4 text-muted">{m.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </Section>
  )
}
