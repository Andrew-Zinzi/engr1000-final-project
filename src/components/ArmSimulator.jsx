import { useEffect, useMemo, useRef, useState } from 'react'
import { Cable, Crosshair, Pause, Play, RotateCcw, Ruler, Scan, Spline } from 'lucide-react'
import { ARM, ARM_REGIONS, MAX_TIP_ROTATION } from '../data/projectData'
import { Panel, Section, SpecRow, StatusBadge } from './ui/Blueprint'

/* ---------------------------------------------------------------
   GEOMETRY
   15 segments in a chain. Every joint (including the one at the base)
   bends by the same angle φ, limited to ±25°, so the tip rotates N·φ.
   Segments taper toward the tip, so a full curl forms a spiral.
   SVG y points down, so +φ (curl "up") subtracts y.
   --------------------------------------------------------------- */
const N = ARM.segments
const MAX = ARM.maxSegAngle
const VIEW_W = 680
const VIEW_H = 560
const BASE = { x: 210, y: 280 }
const ARM_PX = 370 // neutral length on screen
const PX_PER_MM = ARM_PX / ARM.lengthMm
const Q = ARM.lengthTaper
const SEG_LEN = Array.from({ length: N }, (_, k) => ((ARM_PX * (1 - Q)) / (1 - Q ** N)) * Q ** k)
const W0 = 40 // px width at the base
const GAP = 1.6 // px gap between segments
const MOUNT_W = 70
const MOUNT_LEFT = BASE.x - MOUNT_W
const TAIL = 60 // px of string outside the mount at neutral

const rad = (d) => (d * Math.PI) / 180
const widthAt = (i) => W0 * Q ** (i * 0.7) // width tapers more gently than length
const dirOf = (h) => ({ x: Math.cos(h), y: -Math.sin(h) })
const normalOf = (h) => ({ x: -Math.sin(h), y: -Math.cos(h) }) // points to the "upper" side
const add = (p, v, s = 1) => ({ x: p.x + v.x * s, y: p.y + v.y * s })
const polyStr = (pts) => pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')

// distance from the centreline to the string guide at joint i (mm)
const stringOffsetMm = (i) =>
  ARM.stringOffsetBaseMm + (ARM.stringOffsetTipMm - ARM.stringOffsetBaseMm) * (i / (N - 1))
const SUM_OFFSET_MM = Array.from({ length: N }, (_, i) => stringOffsetMm(i)).reduce((a, b) => a + b, 0)

/** String pull (mm) needed to bend every joint by φ: each joint shortens that side by r·φ. */
const stringPullMm = (phiDeg) => SUM_OFFSET_MM * Math.abs(rad(phiDeg))

function armGeometry(phiDeg) {
  const phi = rad(phiDeg)
  const joints = [{ ...BASE }]
  const segments = []
  for (let k = 0; k < N; k++) {
    const h = (k + 1) * phi
    const d = dirOf(h)
    const n = normalOf(h)
    const p0 = joints[k]
    const p1 = add(p0, d, SEG_LEN[k])
    joints.push(p1)
    const s = add(p0, d, GAP)
    const e = add(p1, d, -GAP)
    const ws = widthAt(k) / 2
    const we = widthAt(k + 1) / 2
    segments.push({
      k,
      h,
      n,
      w: ws + we,
      mid: add(p0, d, SEG_LEN[k] / 2),
      pts: [add(s, n, ws), add(e, n, we), add(e, n, -we), add(s, n, -ws)],
      // string guide holes at 25% and 75% of the segment, one on each side
      guides: [0.25, 0.75].map((f) => {
        const c = add(p0, d, SEG_LEN[k] * f)
        const off = (widthAt(k + f) / 2) * 0.62
        return { up: add(c, n, off), low: add(c, n, -off) }
      }),
    })
  }
  return { joints, segments, tip: joints[N] }
}

const regionOfSegment = (k) => Object.values(ARM_REGIONS).find((r) => r.segments.includes(k))?.key

/* ---------------------------------------------------------------
   ANIMATION HOOK — eases the displayed angle toward the target and
   optionally runs a sinusoidal sweep between the limits.
   --------------------------------------------------------------- */
function useSegmentAngle() {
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
        const t = (targetRef.current = MAX * Math.sin(((now - s.t0) / 1000) * 0.8))
        setTargetState(Math.round(t * 2) / 2)
      }
      // time-based exponential easing (τ ≈ 120 ms), independent of frame rate
      const k = 1 - Math.exp(-dt / 120)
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
    const clamped = Math.max(-MAX, Math.min(MAX, v))
    targetRef.current = clamped
    setTargetState(clamped)
  }

  const toggleSweep = () => {
    const on = !sweepRef.current.on
    if (on) {
      // start the sine wave at the current target so there is no jump
      const phase = Math.asin(targetRef.current / MAX) / 0.8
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
const UPPER = '#1fb39a'
const LOWER = '#d0852a'
const MONO = 'JetBrains Mono, monospace'

function ArmSchematic({ angle, selected, onSelect }) {
  const geo = armGeometry(angle)
  const pullPx = stringPullMm(angle) * PX_PER_MM
  const upperPulled = angle > 0.05
  const lowerPulled = angle < -0.05

  // static construction geometry (envelope at ±25° per joint)
  const envelope = useMemo(() => {
    const tipPath = []
    for (let a = -MAX; a <= MAX; a += 0.5) tipPath.push(armGeometry(a).tip)
    return { up: armGeometry(MAX).joints, down: armGeometry(-MAX).joints, tipPath }
  }, [])

  const neutralTip = { x: BASE.x + ARM_PX, y: BASE.y }
  const tip = geo.tip
  const dispMm = Math.hypot(tip.x - neutralTip.x, tip.y - neutralTip.y) / PX_PER_MM

  // strings: mount exit → each segment's guides → tied off at the top segment
  const last = geo.segments[N - 1]
  const anchor = (side) => add(add(geo.joints[N], dirOf(last.h), -GAP - 2), last.n, side * (widthAt(N) / 2) * 0.62)
  const exitOff = (W0 / 2) * 0.62
  const stringPath = (side, tailPx) => [
    { x: MOUNT_LEFT - tailPx, y: BASE.y - side * exitOff },
    { x: BASE.x, y: BASE.y - side * exitOff },
    ...geo.segments.flatMap((s) => s.guides.map((g) => (side > 0 ? g.up : g.low))),
    anchor(side),
  ]
  const strings = [
    { side: 1, color: UPPER, pulled: upperPulled, tail: TAIL + (upperPulled ? pullPx : -pullPx), label: 'UPPER' },
    { side: -1, color: LOWER, pulled: lowerPulled, tail: TAIL + (lowerPulled ? pullPx : -pullPx), label: 'LOWER' },
  ]

  // region tags sit on the outside (convex side) of the curl
  const convex = angle > 0.05 ? -1 : 1
  const tags = Object.values(ARM_REGIONS).map((r) => {
    const s = geo.segments[r.segments[Math.floor(r.segments.length / 2)]]
    const off = s.w / 2
    return {
      key: r.key,
      tag: r.tag,
      a: add(s.mid, s.n, convex * (off + 2)),
      b: add(s.mid, s.n, convex * (off + 22)),
      c: add(s.mid, s.n, convex * (off + 32)),
    }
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
  const segFill = (key) => (selected === key ? 'rgb(100 255 218 / 0.16)' : 'rgb(13 33 65 / 0.95)')
  const segStroke = (key) => (selected === key ? '#64ffda' : 'rgb(100 255 218 / 0.55)')
  const total = angle * N

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className="h-auto w-full select-none"
      role="group"
      aria-label={`String-driven arm schematic: each of ${N} segments bent ${angle.toFixed(1)} degrees, tip rotated ${total.toFixed(0)} degrees`}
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
        <line x1={MOUNT_LEFT - 20} y1={BASE.y} x2={VIEW_W - 20} y2={BASE.y} strokeDasharray="14 4 2 4" />
        <polyline points={polyStr(envelope.up)} strokeDasharray="3 5" />
        <polyline points={polyStr(envelope.down)} strokeDasharray="3 5" />
        <polyline points={polyStr(envelope.tipPath)} stroke="rgb(0 240 255 / 0.35)" strokeDasharray="2 4" />
      </g>

      {/* neutral tip reference crosshair */}
      <g stroke="rgb(0 240 255 / 0.6)" strokeWidth="1">
        <line x1={neutralTip.x - 8} y1={neutralTip.y} x2={neutralTip.x + 8} y2={neutralTip.y} />
        <line x1={neutralTip.x} y1={neutralTip.y - 8} x2={neutralTip.x} y2={neutralTip.y + 8} />
        <circle cx={neutralTip.x} cy={neutralTip.y} r="4" fill="none" />
      </g>

      {/* --- segments, grouped by anatomy region --- */}
      {Object.keys(ARM_REGIONS).map((key) => (
        <g key={key} {...regionProps(key)}>
          {key === 'base' && (
            <g>
              <rect x={MOUNT_LEFT} y={BASE.y - 44} width={MOUNT_W - GAP} height="88" fill={segFill(key)} stroke={segStroke(key)} />
              <rect x={MOUNT_LEFT} y={BASE.y - 44} width={MOUNT_W - GAP} height="88" fill="url(#hatch)" />
              {[-32, 32].map((dy) => (
                <circle key={dy} cx={MOUNT_LEFT + 14} cy={BASE.y + dy} r="3.5" fill="none" stroke={segStroke(key)} />
              ))}
            </g>
          )}
          {geo.segments
            .filter((s) => regionOfSegment(s.k) === key)
            .map((s) => (
              <polygon
                key={s.k}
                points={polyStr(s.pts)}
                fill={segFill(key)}
                stroke={segStroke(key)}
                strokeWidth={selected === key ? 1.6 : 1}
                strokeLinejoin="round"
                className="transition-[fill] duration-200 group-hover:fill-[rgb(100_255_218/0.10)]"
              />
            ))}
        </g>
      ))}

      {/* --- strings --- */}
      <g pointerEvents="none" fill="none">
        {strings.map((st) => (
          <polyline
            key={st.side}
            points={polyStr(stringPath(st.side, Math.max(12, st.tail)))}
            stroke={st.color}
            strokeWidth={st.pulled ? 2 : 1.2}
            strokeOpacity={st.pulled ? 1 : 0.55}
            strokeDasharray={st.pulled ? undefined : '4 3'}
            strokeLinejoin="round"
          />
        ))}
      </g>
      {/* guide holes, joint pivots and top anchors */}
      <g pointerEvents="none">
        {geo.segments.flatMap((s) =>
          s.guides.flatMap((g, i) => [
            <circle key={`${s.k}u${i}`} cx={g.up.x} cy={g.up.y} r="1.6" fill="#0a192f" stroke={UPPER} strokeWidth="0.8" />,
            <circle key={`${s.k}l${i}`} cx={g.low.x} cy={g.low.y} r="1.6" fill="#0a192f" stroke={LOWER} strokeWidth="0.8" />,
          ]),
        )}
        {geo.joints.slice(0, N).map((j, i) => (
          <circle key={i} cx={j.x} cy={j.y} r="1.8" fill="#64ffda" />
        ))}
        {[1, -1].map((side) => {
          const p = anchor(side)
          return <rect key={side} x={p.x - 2.5} y={p.y - 2.5} width="5" height="5" fill={side > 0 ? UPPER : LOWER} />
        })}
      </g>

      {/* string tails + pull labels */}
      <g fontFamily={MONO} fontSize="9.5" pointerEvents="none">
        {strings.map((st) => {
          const x = MOUNT_LEFT - Math.max(12, st.tail)
          const y = BASE.y - st.side * exitOff
          return (
            <g key={st.side}>
              <circle cx={x} cy={y} r="4.5" fill="#0a192f" stroke={st.color} strokeWidth="1.4" />
              <text x={Math.max(x, 40)} y={y - st.side * 16 + 3} textAnchor="middle" fill={st.pulled ? st.color : 'rgb(143 163 196)'} letterSpacing="1">
                {st.label}
                {st.pulled ? ' · PULL' : ''}
              </text>
            </g>
          )
        })}
      </g>

      {/* --- region tags --- */}
      <g pointerEvents="none" fontFamily={MONO}>
        {tags.map((t) => {
          const col = selected === t.key ? '#64ffda' : 'rgb(143 163 196 / 0.9)'
          return (
            <g key={t.key}>
              <line x1={t.a.x} y1={t.a.y} x2={t.b.x} y2={t.b.y} stroke={col} strokeWidth="1" />
              <circle cx={t.c.x} cy={t.c.y} r="10" fill="#0a192f" stroke={col} />
              <text x={t.c.x} y={t.c.y + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill={col}>
                {t.tag}
              </text>
            </g>
          )
        })}
      </g>

      {/* --- tip displacement dimension --- */}
      {dispMm > 3 && (
        <g pointerEvents="none">
          <line
            x1={neutralTip.x}
            y1={neutralTip.y}
            x2={tip.x}
            y2={tip.y}
            stroke="#00f0ff"
            strokeWidth="1"
            strokeDasharray="5 3"
            markerStart="url(#arrow)"
            markerEnd="url(#arrow)"
          />
          <text x={(neutralTip.x + tip.x) / 2 + 10} y={(neutralTip.y + tip.y) / 2 + 4} fontFamily={MONO} fontSize="10.5" fill="#e6f1ff">
            δ {dispMm.toFixed(0)} mm
          </text>
        </g>
      )}
      <g filter="url(#glow)" pointerEvents="none">
        <circle cx={tip.x} cy={tip.y} r="3.5" fill="#00f0ff" />
      </g>

      {/* --- readout box --- */}
      <g transform="translate(16 16)" fontFamily={MONO} pointerEvents="none">
        <rect width="198" height="58" fill="#0a192f" fillOpacity="0.85" stroke="rgb(100 255 218 / 0.4)" />
        <text x="12" y="23" fontSize="12" fill="#00f0ff">
          φ = {angle >= 0 ? '+' : '−'}
          {Math.abs(angle).toFixed(1)}° / joint
        </text>
        <text x="12" y="44" fontSize="12" fill="#e6f1ff">
          Σθ = {total >= 0 ? '+' : '−'}
          {Math.abs(total).toFixed(0)}° at tip
        </text>
      </g>

      {/* legend + scale bar */}
      <g transform={`translate(24 ${VIEW_H - 46})`} fontFamily={MONO} fontSize="9" fill="rgb(143 163 196)">
        <line x1="0" y1="-3" x2="22" y2="-3" stroke="rgb(143 163 196 / 0.6)" strokeDasharray="3 5" />
        <text x="30" y="0">±{MAX}° / JOINT ENVELOPE</text>
        <rect y="18" width={25 * PX_PER_MM} height="5" fill="#64ffda" fillOpacity="0.8" />
        <rect x={25 * PX_PER_MM} y="18" width={25 * PX_PER_MM} height="5" fill="none" stroke="#64ffda" strokeOpacity="0.8" />
        <text y="13">0</text>
        <text x={50 * PX_PER_MM} y="13" textAnchor="end">
          50 mm
        </text>
      </g>
      <text x={VIEW_W - 16} y={VIEW_H - 18} textAnchor="end" fontFamily={MONO} fontSize="9" fill="rgb(143 163 196 / 0.8)">
        FIG 2.1 — {N}-SEGMENT STRING-DRIVEN MODEL · L={ARM.lengthMm} mm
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
  const first = r.segments[0]
  const lastSeg = r.segments[r.segments.length - 1]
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
        <SpecRow k="Live bend in this region" v={`${(angle * r.segments.length).toFixed(1)}° (segments ${first + 1}–${lastSeg + 1})`} />
      </div>
    </Panel>
  )
}

export default function ArmSimulator() {
  const { target, angle, sweeping, setTarget, toggleSweep } = useSegmentAngle()
  const [selected, setSelected] = useState('mid')

  const geo = armGeometry(angle)
  const dx = (geo.tip.x - (BASE.x + ARM_PX)) / PX_PER_MM
  const dy = (BASE.y - geo.tip.y) / PX_PER_MM
  const disp = Math.hypot(dx, dy)
  const total = angle * N
  const pull = stringPullMm(angle)
  const activeString = angle > 0.05 ? 'Upper string pulled' : angle < -0.05 ? 'Lower string pulled' : 'Both strings slack'
  const pct = (Math.abs(angle) / MAX) * 100
  const sgn = (v, d = 1) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(d)}`
  const tSign = target > 0 ? '+' : target < 0 ? '−' : ''

  const presets = [
    { v: -MAX, label: `−${MAX}°` },
    { v: 0, label: '0° Neutral' },
    { v: MAX, label: `+${MAX}°` },
  ]

  return (
    <Section
      id="simulator"
      code="02"
      kicker="Interactive · Real-time"
      title="Kinematic Arm Simulator"
      intro={`Set the bend of each joint. Each of the ${N} segments can rotate up to ±${MAX}°, so together the tip can turn as far as ±${MAX_TIP_ROTATION}°. Pulling the upper string curls the arm up and pulling the lower string curls it down. Click any lettered region to inspect it.`}
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel label="Schematic View — Side Elevation" className="p-2 pt-10 sm:p-4 sm:pt-10">
            <div className="absolute top-3 right-4 z-10 flex gap-2">
              <StatusBadge live={sweeping}>{sweeping ? 'Sweep running' : 'Manual'}</StatusBadge>
            </div>
            <ArmSchematic angle={angle} selected={selected} onSelect={setSelected} />
          </Panel>

          <Panel label="String Control" className="p-5">
            <div className="grid items-center gap-5 lg:grid-cols-[1fr_auto]">
              <div>
                <div className="mb-1 flex items-center justify-between font-mono text-xs">
                  <label htmlFor="bend" className="tracking-[0.18em] text-muted uppercase">
                    Bend per Joint
                  </label>
                  <span className="text-neon tabular-nums">
                    {tSign}
                    {Math.abs(target).toFixed(1)}° × {N} = {tSign}
                    {Math.abs(target * N).toFixed(0)}°
                  </span>
                </div>
                <input
                  id="bend"
                  type="range"
                  min={-MAX}
                  max={MAX}
                  step={0.5}
                  value={target}
                  onChange={(e) => setTarget(parseFloat(e.target.value))}
                  className="bp-range"
                  aria-valuetext={`${target} degrees per joint`}
                />
                <div className="flex justify-between font-mono text-[10px] text-muted">
                  <span>−25° · lower string</span>
                  <span>0°</span>
                  <span>upper string · +25°</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {presets.map((p) => (
                  <button key={p.v} onClick={() => setTarget(p.v)} className={!sweeping && target === p.v ? 'btn-bp-solid' : 'btn-bp'}>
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

        <Panel label="Live Telemetry" className="p-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-1">
            <Readout icon={Spline} label="Joint Angle φ" value={sgn(angle)} unit="deg / joint" sub={`${pct.toFixed(0)}% of ±${MAX}° limit`} pct={pct} />
            <Readout
              icon={RotateCcw}
              label="Tip Rotation Σθ"
              value={sgn(total, 0)}
              unit="deg"
              sub={`${N} joints × φ`}
              pct={(Math.abs(total) / MAX_TIP_ROTATION) * 100}
            />
            <Readout
              icon={Cable}
              label="String Pull"
              value={pull.toFixed(1)}
              unit="mm"
              sub={activeString}
              pct={(pull / stringPullMm(MAX)) * 100}
              color={angle >= 0 ? UPPER : LOWER}
            />
            <Readout icon={Ruler} label="Tip Displacement" value={disp.toFixed(0)} unit="mm" sub={`Δx ${sgn(dx, 0)} · Δy ${sgn(dy, 0)}`} />
            <Readout icon={Crosshair} label="Bending Joints" value={Math.abs(angle) > 0.05 ? N : 0} unit={`of ${N}`} sub="Strings pass every joint" />
            <Readout icon={Scan} label="Inspecting" value={ARM_REGIONS[selected].tag} unit={ARM_REGIONS[selected].partNo} sub={ARM_REGIONS[selected].name} />
          </div>
        </Panel>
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
