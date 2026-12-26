import Link from "next/link";
import { notFound } from "next/navigation";
import { DOMAINS, dependents, ids, prerequisites, type DomainId } from "../../../lib/domain-graph";
export const dynamicParams = false;
export const generateStaticParams = () => ids.map((id) => ({ id }));
const List = ({ items }: { items: string[] }) => items.length
  ? <ul>{items.map((i) => <li key={i}><Link href={`/domains/${i}/`}>{DOMAINS[i as DomainId][0]}</Link></li>)}</ul>
  : <p>None.</p>;
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ids.includes(id as DomainId)) notFound();
  return <><h1>{DOMAINS[id as DomainId][0]}</h1>
    <h2>Study these first</h2><List items={prerequisites(id)} />
    <h2>Unlocks</h2><List items={dependents(id)} /></>;
}
