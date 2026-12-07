import { BadgeCheck, Camera, ChevronDown, Video } from 'lucide-react'
import { ANGLE_VS_PRESSURE, GALLERY, REPEATABILITY, SPEC_CARDS, STEP_RESPONSE } from '../data/projectData'
import Chart from './ui/Chart'
import Icon from './ui/Icon'
import { Panel, Section } from './ui/Blueprint'

const A = '#1fb39a' // series A (validated palette)
const B = '#d0852a' // series B

const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length
const std = (xs) => {
  const m = mean(xs)
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1))
}
const signed = (v, d = 1) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(d)}`

/** Accessible table fallback for every chart. */
function DataTable({ columns, rows }) {
  return (
    <details className="group mt-3 border-t border-neon/10 pt-3">
      <summary className="flex cursor-pointer list-none items-center gap-1 font-mono text-[10px] tracking-[0.18em] text-muted uppercase hover:text-neon">
        <ChevronDown size={12} className="transition-transform group-open:rotate-180" /> View data table
      </summary>
      <div className="mt-2 max-h-56 overflow-auto">
        <table className="w-full font-mono text-[11px]">
          <thead className="sticky top-0 bg-navy-900 text-muted">
            <tr>
              {columns.map((c) => (
                <th key={c} className="px-2 py-1 text-left font-medium">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-ink">
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-neon/5">
                {r.map((v, j) => (
                  <td key={j} className="px-2 py-1">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

function ChartPanel({ label, title, caption, children }) {
  return (
    <Panel label={label} className="flex flex-col p-5">
      <h3 className="text-base text-ink">{title}</h3>
      <p className="mt-1 mb-4 text-sm text-muted">{caption}</p>
      <div className="mt-auto">{children}</div>
    </Panel>
  )
}

export default function TestingData() {
  const { loading, unloading } = ANGLE_VS_PRESSURE
  const posErr = REPEATABILITY.positive.map((v, i) => ({ x: i + 1, y: +(v - 25).toFixed(2) }))
  const negErr = REPEATABILITY.negative.map((v, i) => ({ x: i + 1, y: +(v + 25).toFixed(2) }))
  const sdPos = std(REPEATABILITY.positive)
  const sdNeg = std(REPEATABILITY.negative)
  const t90 = STEP_RESPONSE.find((d) => d.y >= 22.5)?.x
  const peak = Math.max(...STEP_RESPONSE.map((d) => d.y))

  return (
    <Section
      id="testing"
      code="06"
      kicker="Testing & Performance Data"
      title="Validated Performance"
      intro="Bench tests were run on a protractor backplate with a camera tracking the tip marker. Hover any chart for exact values, or open its data table."
    >
      {/* spec cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {SPEC_CARDS.map((c) => (
          <Panel key={c.label} className={`p-4 ${c.verified ? 'border-neon/60 bg-neon/5' : ''}`}>
            <div className="mb-3 flex items-center justify-between">
              <Icon name={c.icon} size={18} strokeWidth={1.5} className="text-neon" />
              {c.verified && (
                <span className="flex items-center gap-1 font-mono text-[9px] tracking-[0.15em] text-neon uppercase">
                  <BadgeCheck size={12} /> Validated
                </span>
              )}
            </div>
            <div className="font-mono text-[10px] tracking-[0.15em] text-muted uppercase">{c.label}</div>
            <div className="mt-1 flex items-baseline gap-1 font-mono">
              <span className={`text-3xl ${c.verified ? 'text-neon' : 'text-ink'}`}>{c.value}</span>
              <span className="text-sm text-muted">{c.unit}</span>
            </div>
            <div className="mt-1 text-xs text-muted">{c.note}</div>
          </Panel>
        ))}
      </div>

      {/* charts */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <ChartPanel
          label="Fig 6.1"
          title="Bending Angle vs. Differential Pressure"
          caption="Full ±25° range reached at ±60 kPa. The gap between loading and unloading is silicone hysteresis."
        >
          <Chart
            ariaLabel="Line chart of bending angle versus differential pressure for loading and unloading, reaching plus and minus 25 degrees at plus and minus 60 kilopascals"
            series={[
              { name: 'Loading', color: A, data: loading },
              { name: 'Unloading', color: B, data: unloading, dash: '6 4' },
            ]}
            xDomain={[-60, 60]}
            yDomain={[-30, 30]}
            xTicks={[-60, -40, -20, 0, 20, 40, 60]}
            yTicks={[-30, -20, -10, 0, 10, 20, 30]}
            xLabel="ΔP = P_B − P_A  (kPa)"
            yLabel="θ (deg)"
            xFmt={(v) => `ΔP ${signed(v, 0)} kPa`}
            yFmt={(v) => `${signed(v)}°`}
            refLines={[
              { y: 25, label: '+25° LIMIT' },
              { y: -25, label: '−25° LIMIT' },
            ]}
          />
          <DataTable
            columns={['ΔP (kPa)', 'Loading (°)', 'Unloading (°)']}
            rows={loading.map((d, i) => [d.x, d.y, unloading[i].y])}
          />
        </ChartPanel>

        <ChartPanel
          label="Fig 6.2"
          title="Step Response, 0 → +25°"
          caption={`Rise to 90% of target in ${t90} s with ${(((peak - 25) / 25) * 100).toFixed(1)}% overshoot under closed-loop PID.`}
        >
          <Chart
            ariaLabel={`Line chart of bending angle over time for a step input to 25 degrees, reaching 90 percent at ${t90} seconds`}
            series={[{ name: 'Measured θ', color: '#64ffda', data: STEP_RESPONSE }]}
            xDomain={[0, 2]}
            yDomain={[0, 30]}
            xTicks={[0, 0.5, 1, 1.5, 2]}
            yTicks={[0, 5, 10, 15, 20, 25, 30]}
            xLabel="TIME (s)"
            yLabel="θ (deg)"
            xFmt={(v) => `t = ${v.toFixed(2)} s`}
            yFmt={(v) => `${v.toFixed(1)}°`}
            refLines={[
              { y: 25, label: 'TARGET 25°' },
              { y: 22.5, label: '90%', color: 'rgb(143 163 196 / 0.6)' },
            ]}
            vLines={t90 ? [{ x: t90, label: `t₉₀ = ${t90} s` }] : []}
          />
          <DataTable columns={['t (s)', 'θ (°)']} rows={STEP_RESPONSE.filter((_, i) => i % 2 === 0).map((d) => [d.x, d.y])} />
        </ChartPanel>

        <ChartPanel
          label="Fig 6.3"
          title="Repeatability — Error from Commanded ±25°"
          caption={`10 trials per direction. σ = ${sdPos.toFixed(2)}° at +25°, σ = ${sdNeg.toFixed(2)}° at −25°. Shaded band: ±1° tolerance.`}
        >
          <Chart
            mode="dot"
            ariaLabel="Dot plot of angle error over 10 trials for the plus 25 and minus 25 degree commands, all within plus or minus 1 degree"
            series={[
              { name: '+25° command', color: A, data: posErr },
              { name: '−25° command', color: B, data: negErr, shape: 'square' },
            ]}
            xDomain={[0.5, 10.5]}
            yDomain={[-1.5, 1.5]}
            xTicks={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
            yTicks={[-1.5, -1, -0.5, 0, 0.5, 1, 1.5]}
            xLabel="TRIAL #"
            yLabel="ERROR (deg)"
            xFmt={(v) => `Trial ${v}`}
            yFmt={(v) => `${signed(v, 2)}°`}
            bands={[{ y0: -1, y1: 1, color: '#64ffda' }]}
          />
          <DataTable
            columns={['Trial', '+25° cmd (°)', '−25° cmd (°)']}
            rows={REPEATABILITY.positive.map((v, i) => [i + 1, v, REPEATABILITY.negative[i]])}
          />
        </ChartPanel>

        {/* gallery */}
        <Panel label="Fig 6.4 – 6.9 · Test Media" className="p-5">
          <h3 className="text-base text-ink">Prototype Test Gallery</h3>
          <p className="mt-1 mb-4 text-sm text-muted">
            Drop photos / clips in <code className="font-mono text-xs text-neon">public/media</code> and add a{' '}
            <code className="font-mono text-xs text-neon">src</code> in <code className="font-mono text-xs text-neon">projectData.js</code>.
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {GALLERY.map((g) => (
              <figure key={g.fig} className="group relative aspect-[4/3] overflow-hidden border border-dashed border-neon/30 bg-navy-950/60">
                {g.src ? (
                  g.type === 'video' ? (
                    <video src={g.src} className="h-full w-full object-cover" controls muted playsInline />
                  ) : (
                    <img src={g.src} alt={g.caption} className="h-full w-full object-cover" loading="lazy" />
                  )
                ) : (
                  <div className="hatch flex h-full w-full flex-col items-center justify-center gap-1.5 p-2 text-center">
                    {g.type === 'video' ? <Video size={22} className="text-neon/70" /> : <Camera size={22} className="text-neon/70" />}
                    <span className="font-mono text-[9px] tracking-[0.15em] text-muted uppercase">
                      {g.type === 'video' ? 'Video' : 'Photo'} pending
                    </span>
                  </div>
                )}
                <figcaption className="absolute inset-x-0 bottom-0 translate-y-full bg-navy-950/95 p-2 text-[11px] leading-snug text-ink transition-transform group-hover:translate-y-0">
                  <span className="font-mono text-neon">FIG {g.fig}</span> — {g.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </Panel>
      </div>
    </Section>
  )
}
