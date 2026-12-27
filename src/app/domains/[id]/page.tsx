import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DOMAINS, DOMAIN_META, dependents, ids, prerequisites, type DomainId } from "../../../lib/domain-graph";
const LESSONS: Record<DomainId, [string, string][]> = {
  "control-plane": [["/modules/control-plane/", "Control plane module"]], "rag-memory": [["/modules/retrieval/", "Retrieval module"]],
  agents: [["/modules/agents/", "Agents module"], ["/modules/idempotency/", "Idempotency module"]], inference: [["/modules/inference/", "Inference module"]],
  evals: [["/modules/evals/", "Evaluation module"]], security: [["/modules/security/", "Security module"]],
  economics: [["/modules/economics/", "Economics module"]], observability: [["/modules/observability/", "Observability module"]],
  "case-studies": [["/cases/retry/", "Destructive retry drill"], ["/cases/grounding/", "Grounding regression drill"], ["/cases/contradiction/", "Contradiction drill"], ["/capstones/", "Capstone briefs"]],
};
export const dynamicParams = false;
export const generateStaticParams = () => ids.map((id) => ({ id }));
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: DOMAINS[id as DomainId]?.[0] ?? "Domain" };
}
const List = ({ items }: { items: string[] }) => items.length
  ? <ul>{items.map((i) => <li key={i}><Link href={`/domains/${i}/`}>{DOMAINS[i as DomainId][0]}</Link></li>)}</ul>
  : <p>None. This is a starting point.</p>;
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ids.includes(id as DomainId)) notFound();
  const name = DOMAINS[id as DomainId][0];
  const meta = DOMAIN_META[id as DomainId];
  return <>
    <p className="kicker">Domain</p>
    <h1>{name}</h1>
    <p className="lede">{meta.tagline}</p>
    <Badge variant="secondary">{meta.who}</Badge>
    <h2>Outcomes: what you should be able to do</h2>
    <ul>{meta.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
    <h2>Lessons in this domain</h2>
    <ul>{LESSONS[id as DomainId].map(([href, text]) => <li key={href}><Link href={href}>{text}</Link></li>)}</ul>
    <h2>Study these first</h2><List items={prerequisites(id)} />
    <h2>Unlocks</h2><List items={dependents(id)} />
    <div className="hr-label" role="presentation">Before you move on</div>
    <Card><CardHeader><CardTitle className="text-base">Answer without scrolling up</CardTitle></CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p>Which chapter in this domain would a production incident force you to read twice? That is the one to drill, not skim.</p>
        <p>Then take one design you actually own and run it through the <Link href="/grader/">design grader</Link>. Scores on work you cannot defend are entertainment.</p>
      </CardContent></Card>
  </>;
}
