import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, Cpu } from "lucide-react";
import { CALCS } from "../../lib/calculators";
export const metadata = { title: "Calculators" };
export default function Labs() {
  return <>
    <p className="kicker">Tools</p>
    <h1>Calculators</h1>
    <p className="lede">Estimation is the cheapest incident you will ever have: it fails in a browser tab instead of production. Every calculator shows its formula, runs your inputs, and states its assumptions — the number is only as honest as the assumptions you signed.</p>
    <div className="card-grid mt-6">
      <Link href="/labs/kv-cache/"><Card className="h-full transition hover:border-primary"><CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Cpu className="size-4 text-primary" />KV-cache memory</CardTitle>
        <CardDescription>Bytes per cached token from layers, heads and dimensions; total for your concurrency. The arithmetic behind “the GPU is full but idle.”</CardDescription>
      </CardHeader></Card></Link>
      {Object.entries(CALCS).map(([id, c]) => <Link key={id} href={`/labs/${id}/`}>
        <Card className="h-full transition hover:border-primary"><CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Calculator className="size-4 text-primary" />{c.title}</CardTitle>
          <CardDescription>{c.notes.split(". ")[0]}.</CardDescription>
          <Badge variant="outline" className="mt-2 w-fit">→ {c.unit ?? "computed"}</Badge>
        </CardHeader></Card></Link>)}
    </div>
    <div className="hr-label" role="presentation">How to use them well</div>
    <ul>
      <li>Compute the number, then compute the number for the <em>second worst</em> tenant or document: tails decide budgets.</li>
      <li>Write the assumptions out when you paste the result anywhere. “~3 GPUs (assumes 500 tokens in, 200 out, 80% cache miss rate)” is reviewable; “3 GPUs” invites an argument.</li>
      <li>When two calculators disagree, the interesting output is the shared assumption, not either total.</li>
    </ul></>;
}
