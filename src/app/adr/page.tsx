import Link from "next/link";
import type { Metadata } from "next";
import { ADRS } from "@/data/adrs";

export const metadata: Metadata = { title: "Architecture decision records" };

const STATUS_ORDER: Record<string, number> = { accepted: 0, proposed: 1, superseded: 2 };
const LEGEND: [string, string, string][] = [
  ["accepted", "In force. The decision has been taken, reviewed by the affected teams, and is reflected in the modules it touches.", "status-accepted"],
  ["superseded", "Kept for history. A later record replaced it; the status links forward so nobody cites dead reasoning as current practice.", "status-superseded"],
  ["proposed", "Written to force the argument before the decision. It either becomes accepted or is withdrawn — it never lingers.", "status-proposed"],
];

export default function Page() {
  const list = [...ADRS].sort((x, y) => ((STATUS_ORDER[x.status] ?? 9) - (STATUS_ORDER[y.status] ?? 9)) || x.id.localeCompare(y.id));
  return <>
    <p className="kicker">Records</p>
    <h1>Architecture decision records</h1>
    <p className="lede">ADRs are the system’s memory. Each record captures one consequential decision — the context that forced it, the decision itself, its gains and its accepted pains, and the alternatives that lost. They are immutable once accepted: a changed mind writes a new record and supersedes the old one, so the reasoning that produced today’s architecture is always recoverable.</p>
    <p>The records below are the decisions this textbook’s modules implement. Read them alongside the chapters: the control-plane chapter shows how a bundle rolls out (ADR-0001, ADR-0002), the idempotency chapter shows why tool calls carry keys (ADR-0006), and the drills show what happens when one of these decisions is missing from a design. Every figure inside a record is illustrative unless it repeats a checked claim from a module page.</p>

    <h2>How to read a record</h2>
    <p>Each record follows the same shape, and the shape is the discipline. <strong>Context</strong> is what was true when the decision was made — constraints, incidents, numbers. <strong>Decision</strong> is what we now do, stated concretely enough to contradict. <strong>Consequences</strong> lists both gains and accepted pains: a record that lists only gains is marketing, not architecture. <strong>Alternatives</strong> records the losers honestly, because the shortest answer to “did you consider X?” in a review two years later is the paragraph that already did.</p>
    <dl className="card-grid">{LEGEND.map(([s, d, dot]) => <div key={s} className="term-card">
      <dt><span className={`status-dot ${dot}`} aria-hidden /> <span className="ml-1">{s.charAt(0).toUpperCase() + s.slice(1)}</span></dt>
      <dd>{d}</dd>
    </div>)}</dl>

    <h2>The records</h2>
    <div className="tablewrap"><table>
      <caption>{ADRS.length} records · newest decisions supersede older ones by link, never by silence</caption>
      <thead><tr><th>ID</th><th>Decision</th><th>Status</th><th>Date</th><th>Modules</th></tr></thead>
      <tbody>{list.map((x) => <tr key={x.id}>
        <td className="whitespace-nowrap font-mono text-xs">ADR-{x.id}</td>
        <td className="align-top"><Link href={`/adr/${x.slug}/`} className="font-medium">{x.title}</Link>
          {x.supersededBy && <p className="mt-1 text-xs text-muted-foreground">Superseded by ADR-{x.supersededBy}</p>}
          {x.supersedes && <p className="mt-1 text-xs text-muted-foreground">Supersedes ADR-{x.supersedes}</p>}
        </td>
        <td className="whitespace-nowrap align-top"><span className={`status-dot ${"status-" + x.status}`} aria-hidden /> <span className="text-sm">{x.status}</span></td>
        <td className="whitespace-nowrap align-top text-sm text-muted-foreground">{x.date}</td>
        <td className="align-top text-sm text-muted-foreground">{x.modules.join(", ")}</td>
      </tr>)}</tbody>
    </table></div>

    <h2>The process, briefly</h2>
    <p>One record per consequential decision: expensive to reverse, multi-team, or changes a failure mode. The proposing team writes it, the affected teams review it, and the bar for “consequential” is <em>“would a reasonable engineer in two years need the reasoning, not just the outcome?”</em> Small decisions stay in pull requests and module docs where they belong. ADR-0015 records this process itself, including the gardener role that keeps numbering, links and status lines honest — because an ADR collection is a living index, and indexes rot without care.</p>
    <p>If you are designing your own system, borrow the format but write your own records: the value is in the writing, which forces the alternatives to be listed while they are still live arguments, not reconstructed afterward.</p>
  </>;
}
