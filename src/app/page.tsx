import Link from "next/link";
import { DOMAINS, ids } from "../lib/domain-graph";
export default function Home() {
  return <><h1>AI System Design Dojo</h1><p>Nine connected domains. Nine modules and three incident drills are written so far.</p>
    <ul>{ids.map((i) => <li key={i}><Link href={`/domains/${i}/`}>{DOMAINS[i][0]}</Link></li>)}</ul></>;
}
