import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DOMAINS, ids, prerequisites } from "@/lib/domain-graph";
export default function Home() {
  return <><Badge variant="secondary">Production AI engineering</Badge><h1 className="mt-3">Design AI systems that fail safely</h1><p>Modules, calculators and incident drills across nine connected domains.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2">{ids.map((i) => <Link data-slot="domain" key={i} href={`/domains/${i}/`}><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle>{DOMAINS[i][0]}</CardTitle><CardDescription>{prerequisites(i).length} prerequisite domains</CardDescription></CardHeader></Card></Link>)}</div></>;
}
