import { useEffect, useMemo, useRef, useState } from 'react'
import { Activity, Crosshair, Gauge, Pause, Play, Ruler, Scan, Spline } from 'lucide-react'
import { ARM, ARM_REGIONS } from '../data/projectData'
import { Panel, Section, SpecRow, StatusBadge } from './ui/Blueprint'

/* ---------------------------------------------------------------
   GEOMETRY
   Constant-curvature model: the total bend θ is shared equally by
   N segments. SVG y-axis points down, so +θ (bend "up") subtracts y.
   --------------------------------------------------------------- */
const VIEW_W = 860
const VIEW_H = 440
const BASE = { x: 170, y: 220 }
const PX_PER_MM = 2.2
const N = ARM.segments
const ARM_PX = ARM.lengthMm * PX_PER_MM
const SEG_PX = ARM_PX / N
const W_BASE = 54 // px width at root
const W_TIP = 16 // px width at tip
const rad = (d) => (d * Math.PI) / 180

const widthAt = (i) => W_BASE + (W_TIP - W_BASE) * (i / N)
const normalAt = (h) => ({ x: -Math.sin(h), y: -Math.cos(h) }) // dorsal (upper) side

function armGeometry(thetaDeg) {
  const phi = rad(thetaDeg) / N
  const joints = [{ ...BASE }]
  for (let k = 0; k < N; k++) {
    const h = (k + 0.5) * phi
    const p = joints[k]
    joints.push({ x: p.x + Math.cos(h) * SEG_PX, y: p.y - Math.sin(h) * SEG_PX })
  }
  const edge = (i, side) => {
    const n = normalAt(i * phi)
    const w = (widthAt(i) / 2) * side
    return { x: joints[i].x + n.x * w, y: joints[i].y + n.y * w }
  }
  const segments = Array.from({ length: N }, (_, k) => {
    const pts = [edge(k, 1), edge(k + 1, 1), edge(k + 1, -1), edge(k, -1)]
    const h = (k + 0.5) * phi
    const mid = { x: (joints[k].x + joints[k + 1].x) / 2, y: (joints[k].y + joints[k + 1].y) / 2 }
    return { k, pts, h, mid, w: (widthAt(k) + widthAt(k + 1)) / 2 }
  })
  return { joints, segments, tip: joints[N], phi }
}

/** Analytic tip position (mm) for a constant-curvature arc of length L. */
function tipKinematics(thetaDeg) {
  const L = ARM.lengthMm
  const th = rad(thetaDeg)
  if (Math.abs(th) < 1e-6) return { x: L, y: 0, disp: 0 }
  const x = (L * Math.sin(th)) / th
  const y = (L * (1 - Math.cos(th))) / th
  return { x, y, disp: Math.hypot(L - x, y) }
}

const regionOfSegment = (k) => Object.values(ARM_REGIONS).find((r) => r.segments.includes(k))?.key
const polyStr = (pts) => pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')

/* ---------------------------------------------------------------
   ANIMATION HOOK — eases the displayed angle toward the target and
   optionally runs a sinusoidal sweep between the limits.
   --------------------------------------------------------------- */
function useArmAngle() {
  const [target, setTargetState] = useState(0)
  const [angle, setAngle] = useState(0)
  const [sweeping, setSweeping] = useState(false)
  const targetRef = useRef(0)
  const sweepRef = useRef({ on: false, t0: 0 })

  useEffect(() => {
    let raf
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(250, now - last) // ms; capped so a hidden tab doesn't jump
      last = now
      const s = sweepRef.current
      if (s.on) {
        const t = (targetRef.current = ARM.maxAngle * Math.sin(((now - s.t0) / 1000) * 1.1))
        setTargetState(Math.round(t * 2) / 2)
      }
      // time-based exponential easing (τ ≈ 90 ms), independent of frame rate
      const k = 1 - Math.exp(-dt / 90)
      setAngle((a) => {
        const d = targetRef.current - a
        return Math.abs(d) < 0.02 ? targetRef.current : a + d * k
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const setTarget = (v) => {
    sweepRef.current.on = false
    setSweeping(false)
    const clamped = Math.max(-ARM.maxAngle, Math.min(ARM.maxAngle, v))
    targetRef.current = clamped
    setTargetState(clamped)
  }

  const toggleSweep = () => {
    const on = !sweepRef.current.on
    if (on) {
      // start the sine wave at the current target so there is no jump
      const phase = Math.asin(targetRef.current / ARM.maxAngle) / 1.1
      sweepRef.current = { on: true, t0: performance.now() - phase * 1000 }
    } else {
      sweepRef.current.on = false
    }
    setSweeping(on)
  }

  return { target, angle, sweeping, setTarget, toggleSweep }
}

/* ---------------------------------------------------------------
   SVG SCHEMATIC
   --------------------------------------------------------------- */
function ArmSchematic({ angle, selected, onSelect }) {
  const geo = armGeometry(angle)
  const inflateA = Math.max(0, -angle) / ARM.maxAngle // dorsal → bends down
  const inflateB = Math.max(0, angle) / ARM.maxAngle // ventral → bends up

  // static construction geometry (envelope at ±max)
  const envelope = useMemo(() => {
    const up = armGeometry(ARM.maxAngle).joints
    const down = armGeometry(-ARM.maxAngle).joints
    const tipPath = []
    for (let a = -ARM.maxAngle; a <= ARM.maxAngle; a += 1) tipPath.push(armGeometry(a).tip)
    return { up, down, tipPath }
  }, [])

  const neutralTip = { x: BASE.x + ARM_PX, y: BASE.y }
  const tip = geo.tip
  const th = rad(angle)
  const arcR = 46
  const disp = tipKinematics(angle).disp

  const callouts = [
    { key: 'base', joint: 1, label: 'BASE MOUNT' },
    { key: 'mid', joint: 5, label: 'HYDROSTAT CHAMBERS' },
    { key: 'tip', joint: 9, label: 'DISTAL TIP' },
  ].map((c) => {
    const h = c.joint * geo.phi
    const n = normalAt(h)
    const j = geo.joints[c.joint]
    const off = widthAt(c.joint) / 2
    const a = { x: j.x + n.x * off, y: j.y + n.y * off }
    const b = { x: a.x, y: 46 } // callouts share one fixed row above the envelope
    return { ...c, a, b, tag: ARM_REGIONS[c.key].tag }
  })

  const regionProps = (key) => ({
    role: 'button',
    tabIndex: 0,
    'aria-label': `Inspect ${ARM_REGIONS[key].name}`,
    'aria-pressed': selected === key,
    onClick: () => onSelect(key),
    onKeyDown: (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(key)),
    className: 'cursor-pointer outline-none group',
  })

  const segFill = (key) => (selected === key ? 'rgb(100 255 218 / 0.16)' : 'rgb(13 33 65 / 0.92)')
  const segStroke = (key) => (selected === key ? '#64ffda' : 'rgb(100 255 218 / 0.55)')

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className="h-auto w-full select-none"
      role="group"
      aria-label={`Soft robotic arm schematic bent to ${angle.toFixed(1)} degrees`}
    >
      <defs>
        <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="rgb(100 255 218 / 0.35)" strokeWidth="1" />
        </pattern>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,1 L10,5 L0,9 z" fill="#00f0ff" />
        </marker>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* --- construction lines --- */}
      <g stroke="rgb(143 163 196 / 0.35)" strokeWidth="1" fill="none">
        <line x1={BASE.x - 120} y1={BASE.y} x2={VIEW_W - 20} y2={BASE.y} strokeDasharray="14 4 2 4" />
        <polyline points={polyStr(envelope.up)} strokeDasharray="3 5" />
        <polyline points={polyStr(envelope.down)} strokeDasharray="3 5" />
        <polyline points={polyStr(envelope.tipPath)} stroke="rgb(0 240 255 / 0.4)" strokeDasharray="2 4" />
      </g>
      <g fontFamily="JetBrains Mono, monospace" fontSize="10" fill="rgb(143 163 196 / 0.9)">
        <text x={envelope.up[N].x - 6} y={envelope.up[N].y - 16} textAnchor="end">+{ARM.maxAngle}° LIMIT</text>
        <text x={envelope.down[N].x - 6} y={envelope.down[N].y + 24} textAnchor="end">−{ARM.maxAngle}° LIMIT</text>
        <text x={14} y={BASE.y - 6}>℄ AXIS</text>
      </g>

      {/* neutral tip reference crosshair */}
      <g stroke="rgb(0 240 255 / 0.6)" strokeWidth="1">
        <line x1={neutralTip.x - 8} y1={neutralTip.y} x2={neutralTip.x + 8} y2={neutralTip.y} />
        <line x1={neutralTip.x} y1={neutralTip.y - 8} x2={neutralTip.x} y2={neutralTip.y + 8} />
        <circle cx={neutralTip.x} cy={neutralTip.y} r="4" fill="none" />
      </g>

      {/* --- BASE MOUNT (fixed) + segments, grouped by anatomy region --- */}
      {Object.keys(ARM_REGIONS).map((key) => (
        <g key={key} {...regionProps(key)}>
          {key === 'base' && (
            <g>
              <rect x={BASE.x - 74} y={BASE.y - 62} width="74" height="124" fill={segFill(key)} stroke={segStroke(key)} />
              <rect x={BASE.x - 74} y={BASE.y - 62} width="74" height="124" fill="url(#hatch)" />
              <rect x={BASE.x - 92} y={BASE.y - 80} width="18" height="160" fill="rgb(10 25 47)" stroke={segStroke(key)} />
              {[-56, 56].map((dy) => (
                <circle key={dy} cx={BASE.x - 83} cy={BASE.y + dy} r="4" fill="none" stroke={segStroke(key)} />
              ))}
              {/* supply lines */}
              <path d={`M${BASE.x - 92},${BASE.y - 30} h-40`} stroke="#d0852a" strokeOpacity={0.35 + inflateA * 0.65} strokeWidth="2" />
              <path d={`M${BASE.x - 92},${BASE.y + 30} h-40`} stroke="#1fb39a" strokeOpacity={0.35 + inflateB * 0.65} strokeWidth="2" />
              <text x={BASE.x - 160} y={BASE.y - 36} fontSize="9" fontFamily="JetBrains Mono" fill="rgb(143 163 196)">CH-A</text>
              <text x={BASE.x - 160} y={BASE.y + 44} fontSize="9" fontFamily="JetBrains Mono" fill="rgb(143 163 196)">CH-B</text>
            </g>
          )}

          {geo.segments
            .filter((s) => regionOfSegment(s.k) === key)
            .map((s) => {
              const n = normalAt(s.h)
              const off = s.w * 0.24
              const cw = SEG_PX * 0.62
              const baseH = s.w * 0.22
              const deg = (-s.h * 180) / Math.PI
              const chambers = [
                { side: 1, inflate: inflateA, color: '#d0852a' },
                { side: -1, inflate: inflateB, color: '#1fb39a' },
              ]
              return (
                <g key={s.k}>
                  <polygon
                    points={polyStr(s.pts)}
                    fill={segFill(key)}
                    stroke={segStroke(key)}
                    strokeWidth={selected === key ? 1.6 : 1}
                    className="transition-[fill] duration-200 group-hover:fill-[rgb(100_255_218/0.10)]"
                  />
                  {chambers.map((c) => {
                    const ch = baseH * (1 + 0.5 * c.inflate)
                    const cx = s.mid.x + n.x * off * c.side
                    const cy = s.mid.y + n.y * off * c.side
                    return (
                      <rect
                        key={c.side}
                        x={-cw / 2}
                        y={-ch / 2}
                        width={cw}
                        height={ch}
                        rx={ch / 2}
                        transform={`translate(${cx.toFixed(2)} ${cy.toFixed(2)}) rotate(${deg.toFixed(2)})`}
                        fill={c.color}
                        fillOpacity={0.12 + 0.7 * c.inflate}
                        stroke={c.color}
                        strokeOpacity={0.5 + 0.5 * c.inflate}
                        strokeWidth="1"
                      />
                    )
                  })}
                </g>
              )
            })}

          {key === 'tip' && (
            <circle cx={geo.tip.x} cy={geo.tip.y} r={W_TIP / 2} fill={segFill(key)} stroke={segStroke(key)} />
          )}
        </g>
      ))}

      {/* strain-limiting spine / tendon channel */}
      <polyline
        points={polyStr(geo.joints)}
        fill="none"
        stroke="#e6f1ff"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeDasharray="6 3"
        pointerEvents="none"
      />
      {geo.joints.map((j, i) => (
        <circle key={i} cx={j.x} cy={j.y} r="1.8" fill="#64ffda" pointerEvents="none" />
      ))}

      {/* --- callouts --- */}
      <g pointerEvents="none" fontFamily="JetBrains Mono, monospace">
        {callouts.map((c) => {
          const on = selected === c.key
          const col = on ? '#64ffda' : 'rgb(143 163 196 / 0.9)'
          return (
            <g key={c.key}>
              <line x1={c.a.x} y1={c.a.y} x2={c.b.x} y2={c.b.y + 11} stroke={col} strokeWidth="1" strokeDasharray={on ? undefined : '3 3'} />
              <circle cx={c.a.x} cy={c.a.y} r="2.2" fill={col} />
              <circle cx={c.b.x} cy={c.b.y} r="11" fill="#0a192f" stroke={col} />
              <text x={c.b.x} y={c.b.y + 4} textAnchor="middle" fontSize="11" fill={col} fontWeight="600">
                {c.tag}
              </text>
              <text x={c.b.x + 17} y={c.b.y + 3.5} fontSize="9.5" letterSpacing="1.2" fill={col}>
                {c.label}
              </text>
            </g>
          )
        })}
      </g>

      {/* --- bend angle annotation at tip --- */}
      <g pointerEvents="none" stroke="#00f0ff" strokeWidth="1" fill="none">
        <line x1={tip.x} y1={tip.y} x2={tip.x + 70} y2={tip.y} strokeDasharray="4 3" strokeOpacity="0.7" />
        <line x1={tip.x} y1={tip.y} x2={tip.x + 70 * Math.cos(th)} y2={tip.y - 70 * Math.sin(th)} />
        {Math.abs(angle) > 0.5 && (
          <path
            d={`M${tip.x + arcR},${tip.y} A${arcR},${arcR} 0 0 ${angle > 0 ? 0 : 1} ${tip.x + arcR * Math.cos(th)},${tip.y - arcR * Math.sin(th)}`}
            markerEnd="url(#arrow)"
          />
        )}
      </g>
      <text
        x={tip.x + 78}
        y={tip.y - 34 * Math.sin(th / 2) + 4}
        fontFamily="JetBrains Mono, monospace"
        fontSize="12"
        fill="#00f0ff"
        pointerEvents="none"
      >
        θ = {angle >= 0 ? '+' : '−'}
        {Math.abs(angle).toFixed(1)}°
      </text>

      {/* --- tip displacement dimension --- */}
      {disp > 1.5 && (
        <g pointerEvents="none">
          <line
            x1={neutralTip.x}
            y1={neutralTip.y}
            x2={tip.x}
            y2={tip.y}
            stroke="#00f0ff"
            strokeWidth="1"
            markerStart="url(#arrow)"
            markerEnd="url(#arrow)"
          />
          <text
            x={(neutralTip.x + tip.x) / 2 + 10}
            y={(neutralTip.y + tip.y) / 2 + 4}
            textAnchor="start"
            fontFamily="JetBrains Mono, monospace"
            fontSize="10.5"
            fill="#e6f1ff"
          >
            δ {disp.toFixed(1)} mm
          </text>
        </g>
      )}

      {/* tip marker */}
      <g filter="url(#glow)" pointerEvents="none">
        <circle cx={tip.x} cy={tip.y} r="3.5" fill="#00f0ff" />
      </g>

      {/* scale bar */}
      <g transform={`translate(28 ${VIEW_H - 26})`} fontFamily="JetBrains Mono, monospace" fontSize="9" fill="rgb(143 163 196)">
        <rect width={50 * PX_PER_MM / 2} height="5" fill="#64ffda" fillOpacity="0.8" />
        <rect x={50 * PX_PER_MM / 2} width={50 * PX_PER_MM / 2} height="5" fill="none" stroke="#64ffda" strokeOpacity="0.8" />
        <text y="-5">0</text>
        <text x={50 * PX_PER_MM} y="-5" textAnchor="end">
          50 mm
        </text>
      </g>
      <text x={VIEW_W - 20} y={VIEW_H - 18} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="rgb(143 163 196 / 0.8)">
        FIG 2.1 — CONSTANT-CURVATURE KINEMATIC MODEL · N={N} · L={ARM.lengthMm} mm
      </text>
    </svg>
  )
}

/* ---------------------------------------------------------------
   TELEMETRY + INSPECTOR
   --------------------------------------------------------------- */
function Readout({ icon: Ico, label, value, unit, sub, pct, color = '#64ffda' }) {
  return (
    <div className="border border-neon/15 bg-navy-950/60 p-3">
      <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
        <Ico size={12} className="text-neon" /> {label}
      </div>
      <div className="mt-1.5 flex items-baseline gap-1.5 font-mono tabular-nums">
        <span className="text-2xl text-ink">{value}</span>
        <span className="text-xs text-muted">{unit}</span>
      </div>
      {sub && <div className="mt-0.5 font-mono text-[10px] text-muted">{sub}</div>}
      {pct !== undefined && (
        <div className="mt-2 h-1 bg-navy-700/60">
          <div className="h-full" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
        </div>
      )}
    </div>
  )
}

function Inspector({ regionKey, angle }) {
  const r = ARM_REGIONS[regionKey]
  const pA = Math.max(0, -angle) * ARM.kPaPerDeg
  const pB = Math.max(0, angle) * ARM.kPaPerDeg
  return (
    <Panel label={`Inspector — Detail ${r.tag}`} className="p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">Part No. {r.partNo}</div>
          <h3 className="mt-1 text-lg text-ink">{r.name}</h3>
        </div>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-neon font-mono text-sm text-neon">{r.tag}</span>
      </div>
      <p className="text-sm leading-relaxed text-muted">{r.summary}</p>
      <div className="mt-4">
        <SpecRow k="Material" v={r.material} />
        {r.specs.map(([k, v]) => (
          <SpecRow key={k} k={k} v={v} />
        ))}
        <SpecRow k="Live CH-A / CH-B" v={`${pA.toFixed(1)} / ${pB.toFixed(1)} kPa`} />
      </div>
    </Panel>
  )
}

export default function ArmSimulator() {
  const { target, angle, sweeping, setTarget, toggleSweep } = useArmAngle()
  const [selected, setSelected] = useState('mid')

  const kin = tipKinematics(angle)
  const activeChamber = angle > 0.05 ? 'CH-B (ventral)' : angle < -0.05 ? 'CH-A (dorsal)' : 'Both vented'
  const dP = Math.abs(angle) * ARM.kPaPerDeg
  const dT = Math.abs(angle) * ARM.tendonNPerDeg
  const kappa = rad(angle) / (ARM.lengthMm / 1000)
  const pct = (Math.abs(angle) / ARM.maxAngle) * 100

  const presets = [
    { v: -ARM.maxAngle, label: `−${ARM.maxAngle}°` },
    { v: 0, label: '0° Neutral' },
    { v: ARM.maxAngle, label: `+${ARM.maxAngle}°` },
  ]

  return (
    <Section
      id="simulator"
      code="02"
      kicker="Interactive · Real-time"
      title="Kinematic Arm Simulator"
      intro="Drive the arm across its validated ±25° envelope. Telemetry is computed live from a constant-curvature model. Click any lettered region — or tab to it and press Enter — to inspect its internal anatomy."
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel label="Schematic View — Side Elevation" className="p-2 pt-10 sm:p-4 sm:pt-10">
            <div className="absolute top-3 right-4 z-10 flex gap-2">
              <StatusBadge live={sweeping}>{sweeping ? 'Sweep running' : 'Manual'}</StatusBadge>
            </div>
            <ArmSchematic angle={angle} selected={selected} onSelect={setSelected} />
          </Panel>

          <Panel label="Actuation Control" className="p-5">
            <div className="grid items-center gap-5 lg:grid-cols-[1fr_auto]">
              <div>
                <div className="mb-1 flex items-center justify-between font-mono text-xs">
                  <label htmlFor="bend" className="tracking-[0.18em] text-muted uppercase">
                    Bend Command
                  </label>
                  <span className="text-neon tabular-nums">
                    {target > 0 ? '+' : target < 0 ? '−' : ''}
                    {Math.abs(target).toFixed(1)}°
                  </span>
                </div>
                <input
                  id="bend"
                  type="range"
                  min={-ARM.maxAngle}
                  max={ARM.maxAngle}
                  step={0.5}
                  value={target}
                  onChange={(e) => setTarget(parseFloat(e.target.value))}
                  className="bp-range"
                  aria-valuetext={`${target} degrees`}
                />
                <div className="flex justify-between font-mono text-[10px] text-muted">
                  <span>−25° · CH-A</span>
                  <span>0°</span>
                  <span>CH-B · +25°</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {presets.map((p) => (
                  <button
                    key={p.v}
                    onClick={() => setTarget(p.v)}
                    className={!sweeping && target === p.v ? 'btn-bp-solid' : 'btn-bp'}
                  >
                    {p.label}
                  </button>
                ))}
                <button onClick={toggleSweep} className={sweeping ? 'btn-bp-solid' : 'btn-bp'} aria-pressed={sweeping}>
                  {sweeping ? <Pause size={14} /> : <Play size={14} />} Sweep
                </button>
              </div>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel label="Live Telemetry" className="p-4">
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-1">
              <Readout
                icon={Spline}
                label="Current Angle"
                value={`${angle >= 0 ? '+' : '−'}${Math.abs(angle).toFixed(1)}`}
                unit="deg"
                sub={`${pct.toFixed(0)}% of ±${ARM.maxAngle}° envelope`}
                pct={pct}
              />
              <Readout
                icon={Gauge}
                label="Chamber ΔP"
                value={dP.toFixed(1)}
                unit="kPa"
                sub={activeChamber}
                pct={(dP / (ARM.maxAngle * ARM.kPaPerDeg)) * 100}
                color={angle >= 0 ? '#1fb39a' : '#d0852a'}
              />
              <Readout icon={Activity} label="Tendon ΔT" value={dT.toFixed(2)} unit="N" sub="Antagonist tendon trim" />
              <Readout
                icon={Ruler}
                label="Tip Displacement"
                value={kin.disp.toFixed(1)}
                unit="mm"
                sub={`Δx ${(kin.x - ARM.lengthMm).toFixed(1)} · Δy ${kin.y.toFixed(1)}`}
              />
              <Readout icon={Crosshair} label="Curvature κ" value={kappa.toFixed(2)} unit="1/m" sub="θ / L" />
              <Readout icon={Scan} label="Inspecting" value={ARM_REGIONS[selected].tag} unit={ARM_REGIONS[selected].partNo} sub={ARM_REGIONS[selected].name} />
            </div>
          </Panel>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {Object.values(ARM_REGIONS).map((r) => (
          <button
            key={r.key}
            onClick={() => setSelected(r.key)}
            aria-pressed={selected === r.key}
            className={`flex items-center gap-3 border p-3 text-left font-mono text-xs tracking-wider uppercase transition-colors ${
              selected === r.key ? 'border-neon bg-neon/10 text-neon' : 'border-neon/20 text-muted hover:border-neon/50 hover:text-ink'
            }`}
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-current">{r.tag}</span>
            {r.name}
          </button>
        ))}
      </div>
      <div className="mt-6">
        <Inspector regionKey={selected} angle={angle} />
      </div>
    </Section>
  )
}
