import Link from "next/link";
import { CALCS } from "../../lib/calculators";
export default function Labs() {
  return <><h1>Calculators</h1><ul><li><Link href="/labs/kv-cache/">KV-cache memory</Link></li>
    {Object.entries(CALCS).map(([id, c]) => <li key={id}><Link href={`/labs/${id}/`}>{c.title}</Link></li>)}</ul></>;
}
