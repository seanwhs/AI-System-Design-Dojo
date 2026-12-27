import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ADRS, adrBySlug } from "@/data/adrs";
import { MODULE_NAMES } from "@/components/book";

export const dynamicParams = false;
export const generateStaticParams = () => ADRS.map((x) => ({ slug: x.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const adr = adrBySlug(slug);
  return { title: adr ? `ADR-${adr.id}: ${adr.title}` : "Decision record" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const adr = adrBySlug(slug);
  if (!adr) notFound();
  const i = ADRS.indexOf(adr);
  const prev = ADRS[i - 1], next = ADRS[i + 1];
  const badge = <span className="chip"><span className={`status-dot status-${adr.status} mr-2`} aria-hidden />{adr.status}{adr.supersededBy ? ` — superseded by ADR-${adr.supersededBy}` : ""}{adr.supersedes ? ` — supersedes ADR-${adr.supersedes}` : ""}</span>;
  return <>
    <p className="kicker">Decision record · ADR-{adr.id}</p>
    <h1>{adr.title}</h1>
    <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">{badge}<span>Date: {adr.date}</span><span>Deciders: {adr.deciders.join(", ")}</span></p>
    {adr.status === "superseded" && adr.supersededBy && <aside className="callout callout-warn"><p className="callout-title">Superseded record</p><p>This decision has been replaced by <Link href={`/adr/${ADRS.find((x) => x.id === adr.supersededBy)?.slug}/`}>ADR-{adr.supersededBy}</Link>. The text below is kept as history: it shows the reasoning of its moment and which assumptions later failed.</p></aside>}

    <h2>Context</h2>
    {adr.context.map((p, k) => <p key={k}>{p}</p>)}

    <h2>Decision</h2>
    {adr.decision.map((p, k) => <p key={k}>{p}</p>)}

    <h2>Consequences</h2>
    <dl className="card-grid">
      <div className="term-card"><dt>Gains we accept the design for</dt>{adr.consequences.gains.map((g, k) => <dd key={k} className="mt-2">✓ {g}</dd>)}</div>
      <div className="term-card"><dt>Pains we accept knowingly</dt>{adr.consequences.pains.map((g, k) => <dd key={k} className="mt-2">△ {g}</dd>)}</div>
    </dl>

    <h2>Alternatives considered</h2>
    <ul>{adr.alternatives.map((x) => <li key={x.name}><strong>{x.name}.</strong> {x.whyNot}</li>)}</ul>

    {adr.consult && <>
      <h2>Consulted material</h2>
      <ul>{adr.consult.map((x) => <li key={x}>{x}</li>)}</ul>
    </>}

    <h2>Where this lives in the system</h2>
    <p>Implemented or exercised by: {adr.modules.map((m, k) => <span key={m}>{k > 0 && " · "}<Link href={`/modules/${m}/`}>{MODULE_NAMES[m] ?? m}</Link></span>)}.</p>
    {adr.related.length > 0 && <p>Related records: {adr.related.map((r, k) => {
      const rel = ADRS.find((x) => x.id === r);
      return <span key={r}>{k > 0 && " · "}<Link href={`/adr/${rel?.slug}/`}>ADR-{r}</Link></span>;
    })}.</p>}

    <nav aria-label="Record navigation" className="chunknav">
      {prev ? <Link href={`/adr/${prev.slug}/`} className="tile"><span className="block text-xs uppercase tracking-wide text-muted-foreground">Previous record</span><span className="tile-title">ADR-{prev.id}: {prev.title}</span></Link> : <span />}
      {next ? <Link href={`/adr/${next.slug}/`} className="tile"><span className="block text-xs uppercase tracking-wide text-muted-foreground">Next record</span><span className="tile-title">ADR-{next.id}: {next.title}</span></Link> : <span />}
    </nav>
  </>;
}
