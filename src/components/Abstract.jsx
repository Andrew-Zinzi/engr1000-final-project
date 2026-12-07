import { AlertTriangle, Check, Fish, Lightbulb, X } from 'lucide-react'
import { Panel, Section } from './ui/Blueprint'

const COLUMNS = [
  {
    code: '3.1',
    icon: AlertTriangle,
    title: 'The Problem',
    body: [
      'Conventional robot arms are chains of rigid links and motors. They are precise, but heavy, stiff and unsafe around people or delicate objects.',
      'Every degree of freedom needs its own joint and actuator, so reaching around obstacles or wrapping an irregular object quickly becomes complex and expensive.',
    ],
  },
  {
    code: '3.2',
    icon: Fish,
    title: 'Biological Inspiration',
    body: [
      'An octopus arm has no bones. Bands of longitudinal muscle run down both sides of the arm, along its whole length.',
      'When the muscles on one side contract, that side shortens and the arm curls toward it. The bend is spread along the arm instead of happening at a few joints.',
    ],
  },
  {
    code: '3.3',
    icon: Lightbulb,
    title: 'Our Solution',
    body: [
      'We built an arm of 15 segments with a string running along each side, standing in for the longitudinal muscles. Both strings pass through every segment and are tied off at the top one.',
      'Pulling one string by hand shortens that side and curls the arm toward it. Each segment bends up to ±25°, so the arm can curl up to ±375° with no motors or electronics.',
    ],
  },
]

const COMPARE = [
  ['Degrees of freedom', 'One per joint', 'Continuous along the body'],
  ['Contact safety', 'Hard, high inertia', 'Inherently compliant'],
  ['Grasping irregular shapes', 'Needs custom grippers', 'Passive conformal wrap'],
  ['Part count', 'High (motors, gears, bearings)', 'Low (segments + two strings)'],
  ['Actuation', 'A motor at every joint', 'Two strings, pulled by hand'],
]

export default function Abstract() {
  return (
    <Section
      id="abstract"
      code="03"
      kicker="Executive Summary"
      title="Abstract"
      intro="Soft robotics replaces rigid links with compliant materials that bend continuously. We borrowed the octopus's boneless anatomy to build an arm that curls smoothly along its whole length and is safe to touch."
    >
      <div className="grid gap-6 md:grid-cols-3">
        {COLUMNS.map(({ code, icon: Ico, title, body }) => (
          <Panel key={code} label={`§ ${code}`} className="p-6">
            <Ico className="mb-4 text-neon" size={26} strokeWidth={1.5} />
            <h3 className="mb-3 text-lg text-ink">{title}</h3>
            {body.map((p, i) => (
              <p key={i} className="mb-3 text-sm leading-relaxed text-muted last:mb-0">
                {p}
              </p>
            ))}
          </Panel>
        ))}
      </div>

      <Panel label="Table 3.1 — Rigid vs. Octopus-Inspired" className="mt-10 overflow-x-auto p-0">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-neon/25 font-mono text-[10px] tracking-[0.18em] uppercase">
              <th className="p-4 font-medium text-muted">Criterion</th>
              <th className="p-4 font-medium text-muted">Rigid-Link Arm</th>
              <th className="p-4 font-medium text-neon">Octopus-Inspired Soft Arm</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE.map(([c, rigid, soft]) => (
              <tr key={c} className="border-b border-dashed border-neon/10 last:border-0">
                <td className="p-4 font-mono text-xs text-ink">{c}</td>
                <td className="p-4 text-muted">
                  <span className="inline-flex items-center gap-2">
                    <X size={14} className="shrink-0 text-warn" aria-label="limitation" /> {rigid}
                  </span>
                </td>
                <td className="p-4 text-ink">
                  <span className="inline-flex items-center gap-2">
                    <Check size={14} className="shrink-0 text-neon" aria-label="advantage" /> {soft}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </Section>
  )
}
