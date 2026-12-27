import Link from "next/link";
import { adrsForModule } from "@/data/adrs";

/** Cross-link block: the decision records that a module implements. */
export default function AdrBlock({ module }: { module: string }) {
  const list = adrsForModule(module);
  if (!list.length) return null;
  return <section>
    <h2>Decision records in this chapter</h2>
    <p>The mechanisms this chapter teaches were not discovered by argument alone — they were decided, recorded and reviewed. The records below are the architecture decisions that bind this module; each one lists its context, the alternatives that lost, and the pains accepted knowingly. Read them when a reviewer asks “why is it built this way?” — the honest answer is a link.</p>
    <div className="card-grid">{list.map((x) => <Link key={x.id} href={`/adr/${x.slug}/`} className="tile">
      <p className="flex items-center gap-2 font-bold"><span className={`status-dot status-${x.status}`} aria-hidden /><span className="font-mono text-xs font-semibold text-muted-foreground">ADR-{x.id}</span> {x.title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{x.date} · {x.status}{x.supersededBy ? ` · superseded by ADR-${x.supersededBy}` : ""}</p>
    </Link>)}</div>
  </section>;
}
