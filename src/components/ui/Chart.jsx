import { useRef, useState } from 'react'

/* Lightweight SVG chart (no dependencies) styled for the blueprint theme.
   mode="line": crosshair + tooltip snapping to nearest x.
   mode="dot":  tooltip on nearest point. */
const W = 560
const H = 320
const M = { t: 16, r: 18, b: 44, l: 52 }

export default function Chart({
  series,
  mode = 'line',
  xDomain,
  yDomain,
  xTicks,
  yTicks,
  xLabel,
  yLabel,
  xFmt = (v) => v,
  yFmt = (v) => v,
  refLines = [],
  vLines = [],
  bands = [],
  ariaLabel,
}) {
  const svgRef = useRef(null)
  const [hover, setHover] = useState(null)
  const iw = W - M.l - M.r
  const ih = H - M.t - M.b
  const sx = (x) => M.l + ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * iw
  const sy = (y) => M.t + ih - ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * ih

  const onMove = (e) => {
    const r = svgRef.current.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    const py = ((e.clientY - r.top) / r.height) * H
    if (mode === 'line') {
      const xs = series[0].data.map((d) => d.x)
      let i = 0
      xs.forEach((x, j) => Math.abs(sx(x) - px) < Math.abs(sx(xs[i]) - px) && (i = j))
      setHover({ i, x: xs[i] })
    } else {
      let best = null
      series.forEach((s, si) =>
        s.data.forEach((d, di) => {
          const dist = Math.hypot(sx(d.x) - px, sy(d.y) - py)
          if (!best || dist < best.dist) best = { si, di, dist }
        }),
      )
      setHover(best && best.dist < 40 ? best : null)
    }
  }

  // tooltip content
  let tip = null
  if (hover && mode === 'line') {
    tip = {
      x: sx(hover.x),
      title: xFmt(hover.x),
      rows: series.map((s) => ({ color: s.color, name: s.name, v: yFmt(s.data[hover.i].y) })),
      y: M.t + 8,
    }
  } else if (hover) {
    const s = series[hover.si]
    const d = s.data[hover.di]
    tip = { x: sx(d.x), y: sy(d.y) - 12, title: `${s.name} · ${xFmt(d.x)}`, rows: [{ color: s.color, name: 'Value', v: yFmt(d.y) }] }
  }
  const tipW = 168
  const tipH = 22 + (tip?.rows.length ?? 0) * 16
  const tipX = tip ? (tip.x + 12 + tipW > W - M.r ? tip.x - 12 - tipW : tip.x + 12) : 0
  const tipY = tip ? Math.max(M.t, Math.min(tip.y - (mode === 'dot' ? tipH : 0), H - M.b - tipH)) : 0

  const mono = { fontFamily: 'JetBrains Mono, monospace' }

  return (
    <div>
      {series.length > 1 && (
        <ul className="mb-2 flex flex-wrap gap-4 font-mono text-[11px] text-muted" aria-label="Legend">
          {series.map((s) => (
            <li key={s.name} className="flex items-center gap-2">
              {mode === 'line' ? (
                <svg width="22" height="8" aria-hidden>
                  <line x1="0" y1="4" x2="22" y2="4" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash} />
                </svg>
              ) : (
                <svg width="10" height="10" aria-hidden>
                  {s.shape === 'square' ? <rect x="1" y="1" width="8" height="8" fill={s.color} /> : <circle cx="5" cy="5" r="4" fill={s.color} />}
                </svg>
              )}
              {s.name}
            </li>
          ))}
        </ul>
      )}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-none"
        role="img"
        aria-label={ariaLabel}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        onTouchMove={(e) => onMove(e.touches[0])}
        onTouchEnd={() => setHover(null)}
      >
        {/* bands */}
        {bands.map((b, i) => (
          <rect key={i} x={M.l} width={iw} y={sy(b.y1)} height={sy(b.y0) - sy(b.y1)} fill={b.color} fillOpacity="0.1" />
        ))}
        {/* grid */}
        <g stroke="rgb(143 163 196 / 0.14)" strokeWidth="1">
          {yTicks.map((t) => (
            <line key={t} x1={M.l} x2={W - M.r} y1={sy(t)} y2={sy(t)} />
          ))}
          {xTicks.map((t) => (
            <line key={t} y1={M.t} y2={M.t + ih} x1={sx(t)} x2={sx(t)} />
          ))}
        </g>
        {/* axes */}
        <g stroke="rgb(143 163 196 / 0.5)">
          <line x1={M.l} x2={W - M.r} y1={M.t + ih} y2={M.t + ih} />
          <line x1={M.l} x2={M.l} y1={M.t} y2={M.t + ih} />
        </g>
        <g fontSize="10" fill="rgb(143 163 196)" {...mono}>
          {yTicks.map((t) => (
            <text key={t} x={M.l - 8} y={sy(t) + 3.5} textAnchor="end">
              {t}
            </text>
          ))}
          {xTicks.map((t) => (
            <text key={t} x={sx(t)} y={M.t + ih + 16} textAnchor="middle">
              {t}
            </text>
          ))}
          <text x={M.l + iw / 2} y={H - 6} textAnchor="middle" fontSize="10" letterSpacing="1">
            {xLabel}
          </text>
          <text transform={`translate(13 ${M.t + ih / 2}) rotate(-90)`} textAnchor="middle" fontSize="10" letterSpacing="1">
            {yLabel}
          </text>
        </g>

        {/* reference lines */}
        {refLines.map((r) => (
          <g key={r.label}>
            <line x1={M.l} x2={W - M.r} y1={sy(r.y)} y2={sy(r.y)} stroke={r.color ?? '#00f0ff'} strokeDasharray="5 4" strokeWidth="1" />
            <text x={W - M.r - 4} y={sy(r.y) - 5} textAnchor="end" fontSize="9.5" fill="#e6f1ff" {...mono}>
              {r.label}
            </text>
          </g>
        ))}
        {vLines.map((r) => (
          <g key={r.label}>
            <line y1={M.t} y2={M.t + ih} x1={sx(r.x)} x2={sx(r.x)} stroke={r.color ?? '#00f0ff'} strokeDasharray="5 4" strokeWidth="1" />
            <text x={sx(r.x) + 5} y={M.t + ih - 8} fontSize="9.5" fill="#e6f1ff" {...mono}>
              {r.label}
            </text>
          </g>
        ))}

        {/* data */}
        {series.map((s) =>
          mode === 'line' ? (
            <polyline
              key={s.name}
              points={s.data.map((d) => `${sx(d.x)},${sy(d.y)}`).join(' ')}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeDasharray={s.dash}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ) : (
            <g key={s.name}>
              {s.data.map((d, i) =>
                s.shape === 'square' ? (
                  <rect key={i} x={sx(d.x) - 4.5} y={sy(d.y) - 4.5} width="9" height="9" fill={s.color} stroke="#0a192f" strokeWidth="2" />
                ) : (
                  <circle key={i} cx={sx(d.x)} cy={sy(d.y)} r="5" fill={s.color} stroke="#0a192f" strokeWidth="2" />
                ),
              )}
            </g>
          ),
        )}

        {/* hover layer */}
        {tip && (
          <g pointerEvents="none">
            {mode === 'line' && (
              <>
                <line x1={tip.x} x2={tip.x} y1={M.t} y2={M.t + ih} stroke="#e6f1ff" strokeOpacity="0.4" />
                {series.map((s) => (
                  <circle key={s.name} cx={tip.x} cy={sy(s.data[hover.i].y)} r="4.5" fill={s.color} stroke="#0a192f" strokeWidth="2" />
                ))}
              </>
            )}
            <rect x={tipX} y={tipY} width={tipW} height={tipH} fill="#0a192f" stroke="rgb(100 255 218 / 0.5)" />
            <text x={tipX + 10} y={tipY + 15} fontSize="10" fill="#e6f1ff" {...mono}>
              {tip.title}
            </text>
            {tip.rows.map((r, i) => (
              <g key={r.name} transform={`translate(${tipX + 10} ${tipY + 30 + i * 16})`}>
                <rect y="-7" width="8" height="8" fill={r.color} />
                <text x="14" fontSize="10" fill="rgb(143 163 196)" {...mono}>
                  {r.name}
                </text>
                <text x={tipW - 20} fontSize="10" fill="#e6f1ff" textAnchor="end" {...mono}>
                  {r.v}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </div>
  )
}
