import Link from "next/link";
import { CAPSTONES } from "@/data/capstones";
import { DOMAINS } from "@/lib/domain-graph";
import Reference from "./reference";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(CAPSTONES).map((id) => ({ id }));
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const c = CAPSTONES[(await params).id]!;
  return <><h1>{c.title}</h1><p>{c.brief}</p><h2>Constraints (invented)</h2><ul>{c.constraints.map((x) => <li key={x}>{x}</li>)}</ul>
    <h2>Domains</h2><ul>{c.domains.map((d) => <li key={d}><Link href={`/domains/${d}/`}>{DOMAINS[d][0]}</Link></li>)}</ul>
    <p>Sketch your design first, then score it with the <Link href="/grader/">design grader</Link>.</p>
    <Reference flow={c.flow} decisions={c.decisions} graded={c.graded} /></>;
}
