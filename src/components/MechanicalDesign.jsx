import { ACTUATION_MODES, ARM, ARM_REGIONS, MATERIALS } from '../data/projectData'
import Icon from './ui/Icon'
import { Panel, Section, SpecRow } from './ui/Blueprint'

const UPPER = '#1fb39a'
const LOWER = '#d0852a'

/** Detail of one joint: the next segment rotated to its +25° limit, with both wires. */
function JointDetail() {
  const mono = { fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fill: 'rgb(143 163 196)' }
  const lim = ARM.maxSegAngle
  const P = { x: 200, y: 175 }
  const r = (d) => (d * Math.PI) / 180
  const at = (deg, along, across) => {
    const h = r(deg)
    return { x: P.x + Math.cos(h) * along - Math.sin(h) * across, y: P.y - Math.sin(h) * along - Math.cos(h) * across }
  }
  const seg = (deg) => [at(deg, 4, 31), at(deg, 150, 28), at(deg, 150, -28), at(deg, 4, -31)].map((p) => `${p.x},${p.y}`).join(' ')
  const pt = (p) => `${p.x},${p.y}`
  const upper = [{ x: 20, y: P.y - 21 }, { x: 80, y: P.y - 21 }, { x: 160, y: P.y - 21 }, at(lim, 40, 19), at(lim, 115, 17), at(lim, 142, 17)]
  const lower = [{ x: 20, y: P.y + 21 }, { x: 80, y: P.y + 21 }, { x: 160, y: P.y + 21 }, at(lim, 40, -19), at(lim, 115, -17), at(lim, 142, -17)]
  const R = 172
  const arcEnd = (deg) => at(deg, R, 0)

  return (
    <svg viewBox="0 0 420 320" className="h-auto w-full" role="img" aria-label={`Joint detail: the next segment rotated to its plus ${lim} degree limit. The upper wire is pulled and the lower wire pays out.`}>
      <defs>
        <pattern id="jd-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgb(100 255 218 / 0.3)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* centre line + range of motion */}
      <line x1="30" y1={P.y} x2="400" y2={P.y} stroke="rgb(143 163 196 / 0.4)" strokeDasharray="10 3 2 3" />
      <polygon points={seg(0)} fill="none" stroke="rgb(143 163 196 / 0.35)" strokeDasharray="3 4" />
      <polygon points={seg(-lim)} fill="none" stroke="rgb(143 163 196 / 0.35)" strokeDasharray="3 4" />
      <path d={`M${pt(arcEnd(-lim))} A${R},${R} 0 0 0 ${pt(arcEnd(lim))}`} fill="none" stroke="#00f0ff" strokeWidth="1" />
      {[lim, -lim].map((d) => {
        const p = arcEnd(d)
        return <circle key={d} cx={p.x} cy={p.y} r="3" fill="#00f0ff" />
      })}
      <text x={arcEnd(lim).x + 8} y={arcEnd(lim).y + 4} {...mono} fill="#00f0ff">+{lim}° MAX</text>
      <text x={arcEnd(-lim).x + 8} y={arcEnd(-lim).y + 4} {...mono} fill="#00f0ff">−{lim}° MAX</text>

      {/* segment i (fixed) */}
      <rect x="40" y={P.y - 34} width={P.x - 42} height="68" fill="rgb(13 33 65)" stroke="#64ffda" />
      <rect x="40" y={P.y - 34} width={P.x - 42} height="68" fill="url(#jd-hatch)" />
      {/* segment i+1 at +25° */}
      <polygon points={seg(lim)} fill="rgb(13 33 65)" stroke="#64ffda" />
      <circle cx={P.x} cy={P.y} r="4" fill="#0a192f" stroke="#64ffda" />

      {/* wires */}
      <polyline points={upper.map(pt).join(' ')} fill="none" stroke={UPPER} strokeWidth="2" />
      <polyline points={lower.map(pt).join(' ')} fill="none" stroke={LOWER} strokeWidth="1.4" strokeDasharray="4 3" />
      {[...upper.slice(1, 5), ...lower.slice(1, 5)].map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="#0a192f" stroke={i < 4 ? UPPER : LOWER} />
      ))}

      {/* labels */}
      <text x="40" y={P.y - 42} {...mono} fill={UPPER}>UPPER WIRE · PULLED</text>
      <text x="40" y={P.y + 50} {...mono} fill={LOWER}>LOWER WIRE · PAYS OUT</text>
      <text x="40" y={P.y + 66} {...mono}>SEGMENT i</text>
      <text x={at(lim, 60, -48).x} y={at(lim, 60, -48).y} {...mono}>SEGMENT i+1</text>
      <polyline points={`${P.x},${P.y + 4} ${P.x + 20},${P.y + 70} ${P.x + 34},${P.y + 70}`} fill="none" stroke="rgb(143 163 196 / 0.7)" />
      <text x={P.x + 38} y={P.y + 74} {...mono}>PIVOT</text>
      <text x="410" y="16" textAnchor="end" {...mono}>DETAIL — ONE JOINT</text>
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
      intro={`The arm is a chain of ${ARM.segments} 3D-printed segments, set on hinge pins, on a printed base. Every joint between segments can rotate ±${ARM.maxSegAngle}°, and two wires running along both sides bend all of them at once. Three zones run from base to tip.`}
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

      {/* actuation + joint detail */}
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Panel label="Fig 4.1 — Joint Detail" className="p-4 sm:p-6">
          <JointDetail />
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-muted">
            Pulling the <span className="text-series-a">upper wire</span> closes the upper side of every joint, so each
            segment tips up until it reaches +{ARM.maxSegAngle}°. Pulling the <span className="text-series-b">lower wire</span>{' '}
            does the opposite.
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
      <Panel label="Table 4.1 — Material Schedule" className="mt-10 p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-neon/25 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                <th className="p-4 font-medium">Material</th>
                <th className="p-4 font-medium">Role</th>
                <th className="p-4 font-medium">Note</th>
              </tr>
            </thead>
            <tbody>
              {MATERIALS.map((m) => (
                <tr key={m.name} className="border-b border-dashed border-neon/10 last:border-0">
                  <td className="p-4 font-mono text-xs text-neon">{m.name}</td>
                  <td className="p-4 text-ink">{m.role}</td>
                  <td className="p-4 text-muted">{m.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </Section>
  )
}
