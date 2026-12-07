import { BadgeCheck, Camera, ChevronDown, Video } from 'lucide-react'
import { ANGLE_VS_PULL, GALLERY, REPEATABILITY, SEGMENT_ANGLES, SPEC_CARDS } from '../data/projectData'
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
  const { pulling, releasing } = ANGLE_VS_PULL
  const maxPull = Math.max(...pulling.map((d) => d.x))
  const pullTicks = [-maxPull, -maxPull / 2, 0, maxPull / 2, maxPull].map((v) => Math.round(v))
  const segUp = SEGMENT_ANGLES.upper.map((y, i) => ({ x: i + 1, y }))
  const segDown = SEGMENT_ANGLES.lower.map((y, i) => ({ x: i + 1, y }))
  const posErr = REPEATABILITY.positive.map((v, i) => ({ x: i + 1, y: +(v - 25).toFixed(2) }))
  const negErr = REPEATABILITY.negative.map((v, i) => ({ x: i + 1, y: +(v + 25).toFixed(2) }))
  const sdPos = std(REPEATABILITY.positive)
  const sdNeg = std(REPEATABILITY.negative)

  return (
    <Section
      id="testing"
      code="06"
      kicker="Testing & Performance Data"
      title="Validated Performance"
      intro="Tests were run on a protractor backplate while pulling the strings by hand. Hover any chart for exact values, or open its data table."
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
          title="Joint Angle vs. String Pull"
          caption={`Average joint angle as one string is pulled (+) or the other (−). Every joint reaches its ±25° stop at about ${maxPull} mm of pull. The gap between pulling and releasing comes from string friction in the guides.`}
        >
          <Chart
            ariaLabel={`Line chart of average joint angle versus string pull, pulling and releasing, reaching plus and minus 25 degrees at plus and minus ${maxPull} millimetres`}
            series={[
              { name: 'Pulling', color: A, data: pulling },
              { name: 'Releasing', color: B, data: releasing, dash: '6 4' },
            ]}
            xDomain={[-maxPull, maxPull]}
            yDomain={[-30, 30]}
            xTicks={pullTicks}
            yTicks={[-30, -20, -10, 0, 10, 20, 30]}
            xLabel="STRING PULL (mm)  − lower · upper +"
            yLabel="φ (deg / joint)"
            xFmt={(v) => `Pull ${signed(v, 0)} mm`}
            yFmt={(v) => `${signed(v)}°`}
            refLines={[
              { y: 25, label: '+25° STOP' },
              { y: -25, label: '−25° STOP' },
            ]}
          />
          <DataTable columns={['Pull (mm)', 'Pulling (°)', 'Releasing (°)']} rows={pulling.map((d, i) => [d.x, d.y, releasing[i].y])} />
        </ChartPanel>

        <ChartPanel
          label="Fig 6.2"
          title="Angle of Each Segment at Full Pull"
          caption={`Every one of the ${segUp.length} joints, measured with each string fully pulled. None go past the ±25° limit.`}
        >
          <Chart
            mode="dot"
            ariaLabel={`Dot plot of the measured angle at each of ${segUp.length} segments with the upper string and then the lower string fully pulled, all within plus or minus 25 degrees`}
            series={[
              { name: 'Upper string pulled', color: A, data: segUp },
              { name: 'Lower string pulled', color: B, data: segDown, shape: 'square' },
            ]}
            xDomain={[0.5, segUp.length + 0.5]}
            yDomain={[-30, 30]}
            xTicks={segUp.map((d) => d.x)}
            yTicks={[-30, -20, -10, 0, 10, 20, 30]}
            xLabel="SEGMENT # (1 = BASE)"
            yLabel="φ (deg)"
            xFmt={(v) => `Segment ${v}`}
            yFmt={(v) => `${signed(v)}°`}
            refLines={[
              { y: 25, label: '+25° LIMIT' },
              { y: -25, label: '−25° LIMIT' },
            ]}
          />
          <DataTable
            columns={['Segment', 'Upper pulled (°)', 'Lower pulled (°)']}
            rows={SEGMENT_ANGLES.upper.map((v, i) => [i + 1, v, SEGMENT_ANGLES.lower[i]])}
          />
        </ChartPanel>

        <ChartPanel
          label="Fig 6.3"
          title="Repeatability — Error from the ±25° Stop"
          caption={`Average joint angle at full pull, 10 trials per direction. σ = ${sdPos.toFixed(2)}° at +25°, σ = ${sdNeg.toFixed(2)}° at −25°. Shaded band: ±1° tolerance.`}
        >
          <Chart
            mode="dot"
            ariaLabel="Dot plot of joint angle error over 10 trials at full pull in each direction, all within plus or minus 1 degree"
            series={[
              { name: 'Upper string (+25°)', color: A, data: posErr },
              { name: 'Lower string (−25°)', color: B, data: negErr, shape: 'square' },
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
            columns={['Trial', 'Upper pulled (°)', 'Lower pulled (°)']}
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
