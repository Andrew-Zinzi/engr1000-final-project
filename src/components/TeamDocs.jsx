import { ArrowUpRight, FolderGit2, GitBranch, Users } from 'lucide-react'
import { BUDGET, PROJECT, TEAM, TEAM_PHOTO } from '../data/projectData'
import { Panel, Section } from './ui/Blueprint'

const usd = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

function BudgetTable() {
  const total = BUDGET.filter((r) => !r.supplied).reduce((s, r) => s + r.cost, 0)
  return (
    <Panel label="Table 7.1 — Budget" className="p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neon/20 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              <th className="p-4 font-medium">Item</th>
              <th className="p-4 font-medium">Note</th>
              <th className="p-4 text-right font-medium">Cost</th>
            </tr>
          </thead>
          <tbody>
            {BUDGET.map((r) => (
              <tr key={r.item} className="border-b border-dashed border-neon/10">
                <td className="p-4 text-ink">{r.item}</td>
                <td className="p-4 text-muted">{r.note}</td>
                <td className="p-4 text-right font-mono text-xs text-ink tabular-nums">{usd(r.cost)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2} className="p-4 text-muted">
                Total budget (excludes UConn-supplied filament)
              </td>
              <td className="p-4 text-right font-mono text-sm text-neon tabular-nums">{usd(total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  )
}

export default function TeamDocs() {
  return (
    <Section
      id="team"
      code="07"
      kicker="Team & Budget"
      title="Engineering Team 67"
      intro={`Five engineering students at the ${PROJECT.school}, advised by ${PROJECT.advisor}.`}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {TEAM.map((m) => (
          <Panel key={m.name} className="p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="hatch grid h-14 w-14 place-items-center border border-neon/40 font-mono text-sm text-neon">{m.initials}</div>
              <Users size={14} className="ml-auto text-muted" />
            </div>
            <h3 className="font-mono text-sm text-ink">{m.name}</h3>
            <p className="mt-2 font-mono text-[10px] tracking-[0.15em] text-muted uppercase">{m.discipline}</p>
            <ul className="mt-3 space-y-1 text-sm text-neon/90">
              {m.roles.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <Panel label="The Team" className="p-4" as="figure">
          <img src={TEAM_PHOTO.src} alt="The five team members standing side by side" className="w-full" loading="lazy" />
          <figcaption className="mt-3 text-sm text-muted">{TEAM_PHOTO.caption}</figcaption>
        </Panel>
        <BudgetTable />
      </div>

      <Panel label="Source Repository" className="mt-10 flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
        <div>
          <FolderGit2 size={30} strokeWidth={1.4} className="mb-4 text-neon" />
          <div className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">GitHub</div>
          <div className="mt-1 font-mono text-xl break-all text-ink">{PROJECT.repoName}</div>
          <div className="mt-3 flex items-center gap-2 font-mono text-xs text-muted">
            <GitBranch size={13} /> main
          </div>
        </div>
        <a href={PROJECT.repoUrl} target="_blank" rel="noreferrer" className="btn-bp-solid shrink-0 py-3">
          Open Repository <ArrowUpRight size={14} />
        </a>
      </Panel>
    </Section>
  )
}
