import { Terminal } from 'lucide-react'
import { CONTROL_LOOP_CODE, HARDWARE } from '../data/projectData'
import Icon from './ui/Icon'
import { Panel, Section } from './ui/Blueprint'

/** Closed-loop block diagram. */
function BlockDiagram() {
  const box = 'rgb(13 33 65)'
  const blocks = [
    { x: 150, label: 'PID', sub: 'ESP32 @ 100 Hz' },
    { x: 330, label: 'DRIVER', sub: 'MOSFET · Pump · Valves' },
    { x: 510, label: 'SOFT ARM', sub: 'Hydrostat chambers' },
  ]
  const mono = { fontFamily: 'JetBrains Mono, monospace' }
  return (
    <svg viewBox="0 0 760 250" className="h-auto w-full" role="img" aria-label="Control loop: setpoint into summing junction, PID controller, driver, soft arm; flex and pressure sensors feed back to the summing junction">
      <defs>
        <marker id="bd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,1 L10,5 L0,9 z" fill="#64ffda" />
        </marker>
      </defs>
      <g stroke="#64ffda" strokeWidth="1.4" fill="none" markerEnd="url(#bd-arrow)">
        <line x1="10" y1="90" x2="68" y2="90" />
        <line x1="92" y1="90" x2="148" y2="90" />
        <line x1="270" y1="90" x2="328" y2="90" />
        <line x1="450" y1="90" x2="508" y2="90" />
        <line x1="630" y1="90" x2="748" y2="90" />
        {/* feedback */}
        <polyline points="690,90 690,200 80,200 80,104" />
      </g>
      {/* summing junction */}
      <circle cx="80" cy="90" r="12" fill={box} stroke="#64ffda" strokeWidth="1.4" />
      <g stroke="#64ffda" strokeWidth="1.2">
        <line x1="72" y1="82" x2="88" y2="98" />
        <line x1="88" y1="82" x2="72" y2="98" />
      </g>
      <text x="56" y="80" fill="#64ffda" fontSize="12" {...mono}>+</text>
      <text x="86" y="120" fill="#64ffda" fontSize="12" {...mono}>−</text>

      {blocks.map((b) => (
        <g key={b.label}>
          <rect x={b.x} y="60" width="120" height="60" fill={box} stroke="#64ffda" strokeWidth="1.2" />
          <text x={b.x + 60} y="88" textAnchor="middle" fill="#e6f1ff" fontSize="13" fontWeight="600" {...mono}>
            {b.label}
          </text>
          <text x={b.x + 60} y="105" textAnchor="middle" fill="rgb(143 163 196)" fontSize="9" {...mono}>
            {b.sub}
          </text>
        </g>
      ))}

      {/* sensor block on feedback path */}
      <rect x="330" y="178" width="200" height="44" fill={box} stroke="#00f0ff" strokeWidth="1.2" />
      <text x="430" y="198" textAnchor="middle" fill="#e6f1ff" fontSize="12" fontWeight="600" {...mono}>
        SENSORS
      </text>
      <text x="430" y="213" textAnchor="middle" fill="rgb(143 163 196)" fontSize="9" {...mono}>
        Flex · Pressure ×2 · IMU
      </text>

      <g fill="rgb(143 163 196)" fontSize="10" {...mono}>
        <text x="10" y="80">θ_ref</text>
        <text x="100" y="80">e(t)</text>
        <text x="280" y="80">u(t)</text>
        <text x="460" y="80">P_A, P_B</text>
        <text x="700" y="80">θ(t)</text>
        <text x="100" y="194">θ_meas</text>
      </g>
      <text x="750" y="244" textAnchor="end" fill="rgb(143 163 196 / 0.8)" fontSize="9" {...mono}>
        FIG 5.1 — CLOSED-LOOP BEND CONTROL
      </text>
    </svg>
  )
}

export default function ControlSystems() {
  return (
    <Section
      id="controls"
      code="05"
      kicker="Control Systems & Electronics"
      title="Sense → Decide → Actuate"
      intro="An ESP32 runs a 100 Hz PID loop. It compares the commanded bend angle to the measured angle from a flex sensor along the spine, then drives the pump and solenoid valves to pressurise one chamber row and vent the other."
    >
      <Panel label="Control Architecture" className="p-4 sm:p-6">
        <BlockDiagram />
      </Panel>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_1fr] [&>*]:min-w-0">
        <div className="grid gap-4 sm:grid-cols-2">
          {HARDWARE.map((h) => (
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

        <Panel label="firmware/control_loop.ino" className="flex flex-col p-0">
          <div className="flex items-center gap-2 border-b border-neon/15 px-4 py-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
            <Terminal size={13} className="text-neon" /> Pseudocode excerpt
          </div>
          <pre className="flex-1 overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-ink/90">
            <code>
              {CONTROL_LOOP_CODE.split('\n').map((line, i) => (
                <div key={i} className="flex">
                  <span className="mr-4 w-6 shrink-0 text-right text-muted/50 select-none">{i + 1}</span>
                  <span className={line.trim().startsWith('//') ? 'text-neon/70' : ''}>{line || ' '}</span>
                </div>
              ))}
            </code>
          </pre>
        </Panel>
      </div>
    </Section>
  )
}
