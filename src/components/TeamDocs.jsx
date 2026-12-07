import { useState } from 'react'
import { ArrowUpRight, ChevronDown, Download, FileBox, FolderGit2, GitBranch, Users } from 'lucide-react'
import { BOM, CAD_FILES, PROJECT, TEAM } from '../data/projectData'
import { Panel, Section } from './ui/Blueprint'

const usd = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

function BomTable() {
  const [open, setOpen] = useState(false)
  const total = BOM.reduce((s, r) => s + r.qty * r.unit, 0)
  return (
    <Panel label="Table 7.1 — Bill of Materials" className="p-0">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="bom-table"
        className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-neon/5"
      >
        <div>
          <div className="font-mono text-sm text-ink">Bill of Materials</div>
          <div className="mt-1 font-mono text-[11px] text-muted">
            {BOM.length} line items · Total <span className="text-neon">{usd(total)}</span>
          </div>
        </div>
        <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-neon uppercase">
          {open ? 'Collapse' : 'Expand'}
          <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>

      <div id="bom-table" hidden={!open} className="overflow-x-auto border-t border-neon/20">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-neon/20 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              <th className="p-3 pl-5 font-medium">#</th>
              <th className="p-3 font-medium">Item</th>
              <th className="p-3 font-medium">Part No.</th>
              <th className="p-3 font-medium">Category</th>
              <th className="p-3 text-right font-medium">Qty</th>
              <th className="p-3 text-right font-medium">Unit</th>
              <th className="p-3 pr-5 text-right font-medium">Ext.</th>
            </tr>
          </thead>
          <tbody>
            {BOM.map((r, i) => (
              <tr key={r.part} className="border-b border-dashed border-neon/10">
                <td className="p-3 pl-5 font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</td>
                <td className="p-3 text-ink">{r.item}</td>
                <td className="p-3 font-mono text-xs text-neon/80">{r.part}</td>
                <td className="p-3 text-xs text-muted">{r.category}</td>
                <td className="p-3 text-right font-mono text-xs text-ink tabular-nums">{r.qty}</td>
                <td className="p-3 text-right font-mono text-xs text-ink tabular-nums">{usd(r.unit)}</td>
                <td className="p-3 pr-5 text-right font-mono text-xs text-ink tabular-nums">{usd(r.qty * r.unit)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={6} className="p-3 pl-5 text-right font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                Total project cost
              </td>
              <td className="p-3 pr-5 text-right font-mono text-sm text-neon tabular-nums">{usd(total)}</td>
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
      kicker="Team & Documentation"
      title="Engineering Team 67"
      intro="Everything needed to reproduce the arm — CAD, segment files, string routing and BOM — lives in the project repository."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TEAM.map((m) => (
          <Panel key={m.name} className="p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="hatch grid h-14 w-14 place-items-center border border-neon/40 font-mono text-sm text-neon">{m.initials}</div>
              <Users size={14} className="ml-auto text-muted" />
            </div>
            <h3 className="font-mono text-sm text-ink">{m.name}</h3>
            <p className="mt-1 text-sm text-neon/90">{m.role}</p>
            <p className="mt-2 font-mono text-[10px] tracking-[0.15em] text-muted uppercase">{m.discipline}</p>
          </Panel>
        ))}
      </div>

      <div className="mt-10">
        <BomTable />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel label="CAD & Documentation" className="p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {CAD_FILES.map((f) => (
              <a
                key={f.name}
                href={f.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 border border-neon/20 p-3 transition-colors hover:border-neon hover:bg-neon/5"
              >
                <FileBox size={20} strokeWidth={1.5} className="shrink-0 text-neon" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm text-ink">{f.name}</div>
                  <div className="font-mono text-[10px] tracking-[0.15em] text-muted uppercase">.{f.format.toLowerCase()}</div>
                </div>
                <Download size={16} className="text-muted transition-colors group-hover:text-neon" />
              </a>
            ))}
          </div>
        </Panel>

        <Panel label="Source Repository" className="flex flex-col justify-between gap-6 p-6">
          <div>
            <FolderGit2 size={30} strokeWidth={1.4} className="mb-4 text-neon" />
            <div className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">GitHub</div>
            <div className="mt-1 font-mono text-xl break-all text-ink">{PROJECT.repoName}</div>
            <div className="mt-3 flex items-center gap-2 font-mono text-xs text-muted">
              <GitBranch size={13} /> main
            </div>
          </div>
          <a href={PROJECT.repoUrl} target="_blank" rel="noreferrer" className="btn-bp-solid w-full py-3">
            Open Repository <ArrowUpRight size={14} />
          </a>
        </Panel>
      </div>
    </Section>
  )
}
