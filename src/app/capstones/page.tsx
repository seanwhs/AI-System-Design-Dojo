import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CAPSTONES } from "@/data/capstones";
export const metadata = { title: "Capstones" };
export default function Page() {
  return <>
    <p className="kicker">Assessment</p>
    <h1>Capstones</h1>
    <p className="lede">Seven briefs with invented constraints, in the style of a senior design interview. Design first, compare second: sketch the system, score it with the <Link href="/grader/">grader</Link>, and only then open the reference design. The reference is one defensible answer, not the answer — what matters is that yours survives the same questions.</p>
    <div className="card-grid mt-6">{Object.entries(CAPSTONES).map(([id, c]) =>
      <Link key={id} href={`/capstones/${id}/`}>
        <Card className="h-full transition hover:border-primary"><CardHeader>
          <CardTitle className="text-base">{c.title}</CardTitle>
          <CardDescription>{c.brief}</CardDescription>
        </CardHeader><CardContent className="flex flex-wrap gap-1.5 pt-0">
          {c.constraints.slice(0, 2).map((x) => <Badge key={x} variant="secondary" className="max-w-full whitespace-normal normal-case">{x}</Badge>)}
          <Badge variant="outline">+{c.constraints.length - 2} constraints</Badge><Badge variant="outline">{c.domains.length} domains</Badge>
        </CardContent></Card>
      </Link>)}</div>
    <div className="hr-label" role="presentation">Working a capstone well</div>
    <ol className="steps">{[
      "Restate the goal and each constraint as a number you can fail (latency budget per stage, spend per report, throughput per hour). Vague constraints produce vague designs.",
      "Draw the request path before picking brands, and annotate every edge with its failure mode; then re-draw the degrade story — what a user sees when each dependency is down.",
      "Decide the determinism boundary out loud: which steps are code, which are model calls, which need a human, and why.",
      "Grade yourself honestly with the rubric (a gap in a level caps the dimension, as it does in a real review), and write the three numbers you would defend: cost per success, stop conditions, rollback time.",
      "Now compare with the reference design — not for the “right answer” but for which of those questions it can answer and yours cannot.",
    ].map((s) => <li key={s}><span>{s}</span></li>)}</ol></>;
}
