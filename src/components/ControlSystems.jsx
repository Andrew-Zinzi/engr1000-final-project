import { Sigma } from 'lucide-react'
import { ARM, MAX_TIP_ROTATION, OPERATION_PARTS, OPERATION_STEPS } from '../data/projectData'
import Icon from './ui/Icon'
import { Panel, Section } from './ui/Blueprint'

const UPPER = '#1fb39a'
const LOWER = '#d0852a'
const MONO = { fontFamily: 'JetBrains Mono, monospace' }

/** Side view of the straight arm showing how both strings are routed. */
function StringRouting() {
  const N = ARM.segments
  const Q = ARM.lengthTaper
  const x0 = 150
  const len = 560
  const cy = 120
  const s0 = (len * (1 - Q)) / (1 - Q ** N)
  const segs = []
  let x = x0
  for (let k = 0; k < N; k++) {
    const l = s0 * Q ** k
    segs.push({ k, x, l, w0: 56 * Q ** k, w1: 56 * Q ** (k + 1) })
    x += l
  }
  const guideY = (k, f, side) => cy - side * ((56 * Q ** (k + f)) / 2) * 0.62
  const stringPts = (side) =>
    [
      [24, cy - side * 17],
      [x0, cy - side * 17],
      ...segs.flatMap((s) => [0.25, 0.75].map((f) => [s.x + s.l * f, guideY(s.k, f, side)])),
      [x - 4, guideY(N - 1, 0.95, side)],
    ]
      .map((p) => p.join(','))
      .join(' ')
  const tip = x
  const label = { ...MONO, fontSize: 10, fill: 'rgb(143 163 196)' }

  return (
    <svg viewBox="0 0 760 250" className="h-auto w-full" role="img" aria-label={`Side view of the ${N}-segment arm. One string runs along each side through a guide on every segment and is tied off at the top segment.`}>
      <defs>
        <marker id="rt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,1 L10,5 L0,9 z" fill={UPPER} />
        </marker>
        <pattern id="rt-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="rgb(100 255 218 / 0.35)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* mount */}
      <rect x={x0 - 64} y={cy - 40} width="62" height="80" fill="rgb(13 33 65)" stroke="rgb(100 255 218 / 0.55)" />
      <rect x={x0 - 64} y={cy - 40} width="62" height="80" fill="url(#rt-hatch)" />

      {/* segments */}
      {segs.map((s) => (
        <polygon
          key={s.k}
          points={`${s.x + 1.5},${cy - s.w0 / 2} ${s.x + s.l - 1.5},${cy - s.w1 / 2} ${s.x + s.l - 1.5},${cy + s.w1 / 2} ${s.x + 1.5},${cy + s.w0 / 2}`}
          fill="rgb(13 33 65)"
          stroke="rgb(100 255 218 / 0.55)"
        />
      ))}

      {/* strings */}
      <polyline points={stringPts(1)} fill="none" stroke={UPPER} strokeWidth="2" />
      <polyline points={stringPts(-1)} fill="none" stroke={LOWER} strokeWidth="1.4" strokeDasharray="4 3" />
      {segs.flatMap((s) =>
        [0.25, 0.75].flatMap((f) =>
          [1, -1].map((side) => (
            <circle key={`${s.k}${f}${side}`} cx={s.x + s.l * f} cy={guideY(s.k, f, side)} r="2" fill="#0a192f" stroke={side > 0 ? UPPER : LOWER} />
          )),
        ),
      )}
      <rect x={tip - 8} y={guideY(N - 1, 0.95, 1) - 3} width="6" height="6" fill={UPPER} />
      <rect x={tip - 8} y={guideY(N - 1, 0.95, -1) - 3} width="6" height="6" fill={LOWER} />

      {/* pull arrow on the upper string */}
      <line x1="80" y1={cy - 34} x2="26" y2={cy - 34} stroke={UPPER} strokeWidth="1.5" markerEnd="url(#rt-arrow)" />
      <text x="26" y={cy - 42} {...label} fill={UPPER}>
        PULL (HAND)
      </text>
      <text x="26" y={cy + 34} {...label} fill={LOWER}>
        PAYS OUT
      </text>

      {/* callouts */}
      <g stroke="rgb(143 163 196 / 0.7)" fill="none">
        <polyline points={`${segs[6].x + segs[6].l * 0.25},${guideY(6, 0.25, 1) - 3} ${segs[6].x + 20},28 ${segs[6].x + 40},28`} />
        <polyline points={`${tip - 5},${guideY(N - 1, 0.95, -1) + 4} ${tip + 6},${cy + 72} ${tip - 4},${cy + 72}`} />
        <polyline points={`${segs[3].x},${cy + 30} ${segs[3].x - 10},${cy + 80} ${segs[3].x + 10},${cy + 80}`} />
      </g>
      <text x={segs[6].x + 44} y="32" {...label}>
        GUIDE HOLES (2 PER SEGMENT)
      </text>
      <text x={tip - 8} y={cy + 76} textAnchor="end" {...label}>
        BOTH STRINGS TIED OFF AT SEGMENT {N}
      </text>
      <text x={segs[3].x + 14} y={cy + 84} {...label}>
        JOINT · ±{ARM.maxSegAngle}° STOP
      </text>

      {/* segment numbers */}
      {[0, 4, 9, 14].map((k) => (
        <text key={k} x={segs[k].x + segs[k].l / 2} y={cy + 48} textAnchor="middle" {...label} fontSize="9">
          {k + 1}
        </text>
      ))}
      <text x="750" y="240" textAnchor="end" {...label} fontSize="9" fill="rgb(143 163 196 / 0.8)">
        FIG 5.1 — STRING ROUTING, SIDE VIEW (NEUTRAL)
      </text>
    </svg>
  )
}

export default function ControlSystems() {
  return (
    <Section
      id="controls"
      code="05"
      kicker="Operation & Actuation"
      title="Operated by Strings"
      intro={`The arm is worked entirely by hand. Two strings run along opposite sides of the arm, through every one of the ${ARM.segments} segments, and are tied off at the top segment. Pulling one string by hand curls the arm toward that side.`}
    >
      <Panel label="String Routing" className="p-4 sm:p-6">
        <StringRouting />
      </Panel>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.2fr] [&>*]:min-w-0">
        <Panel label="How It Moves" className="p-6">
          <ol className="space-y-5">
            {OPERATION_STEPS.map((s) => (
              <li key={s.n} className="flex gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center border border-neon/50 font-mono text-xs text-neon">{s.n}</span>
                <div>
                  <h3 className="font-mono text-sm text-ink">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>

        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {OPERATION_PARTS.map((h) => (
              <Panel key={h.name} className="p-5">
                <div className="mb-3 flex items-center justify-between">
                  <Icon name={h.icon} size={22} strokeWidth={1.5} className="text-neon" />
                  <span className="font-mono text-[9px] tracking-[0.2em] text-muted uppercase">{h.role}</span>
                </div>
                <h3 className="mb-1 font-mono text-sm text-ink">{h.name}</h3>
                <p className="text-sm leading-relaxed text-muted">{h.detail}</p>
              </Panel>
            ))}
          </div>

          <Panel label="Bend Math" className="p-5">
            <div className="flex items-start gap-4">
              <Sigma size={22} strokeWidth={1.5} className="mt-1 shrink-0 text-neon" />
              <div className="space-y-2 text-sm leading-relaxed text-muted">
                <p>
                  Tip rotation: <span className="font-mono text-ink">Σθ = N × φ</span> ={' '}
                  <span className="font-mono text-ink">
                    {ARM.segments} × {ARM.maxSegAngle}° = {MAX_TIP_ROTATION}°
                  </span>{' '}
                  at full pull.
                </p>
                <p>
                  String pull: <span className="font-mono text-ink">ΔL ≈ Σ rᵢ × φ</span>, where rᵢ is how far the string
                  sits from the centreline at joint i. Each joint shortens the pulled side by rᵢ × φ.
                </p>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </Section>
  )
}
