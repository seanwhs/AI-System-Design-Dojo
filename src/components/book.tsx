import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Chapter, Pattern } from "@/data/chapter";
import { ArrowLeft, ArrowRight, CheckCircle2, FlaskConical, KeyRound, Lightbulb, ListChecks, ShieldAlert } from "lucide-react";
import Link from "next/link";

const KINDS = {
  key: { label: "Key idea", Icon: KeyRound, cls: "callout-key" },
  warn: { label: "Watch out", Icon: ShieldAlert, cls: "callout-warn" },
  example: { label: "For example", Icon: FlaskConical, cls: "callout-example" },
  tip: { label: "Practice", Icon: Lightbulb, cls: "callout-tip" },
} as const;

function Callout({ kind, title, children }: { kind: keyof typeof KINDS; title: string; children: string }) {
  const { label, Icon, cls } = KINDS[kind];
  return <aside className={`callout ${cls}`}>
    <p className="callout-title"><Icon className="size-4" aria-hidden />{label}: {title}</p>
    <p>{children}</p>
  </aside>;
}

function PatternRow({ p, bad }: { p: Pattern; bad?: boolean }) {
  return <Card className="border-l-4" style={{ borderLeftColor: bad ? "var(--destructive)" : "var(--success)" }}>
    <CardHeader className="pb-2"><p className={`font-semibold ${bad ? "text-destructive" : "text-foreground"}`}>{bad ? "✗ " : "✓ "}{p.name}</p></CardHeader>
    <CardContent className="space-y-2 text-sm">
      <p><span className="font-semibold">Problem.</span> {p.problem}</p>
      <p><span className="font-semibold">{bad ? "Instead." : "Move."}</span> {p.move}</p>
      <p className="text-muted-foreground"><span className="font-semibold">Watch for.</span> {p.watch}</p>
    </CardContent>
  </Card>;
}

export const MODULE_ORDER = ["control-plane", "retrieval", "agents", "idempotency", "inference", "evals", "security", "economics", "observability"] as const;
export const MODULE_NAMES: Record<string, string> = {
  "control-plane": "AI control plane and routing", retrieval: "Hybrid retrieval and embedding migration",
  agents: "Bounded agents and human approval", idempotency: "Idempotency and retry-safe tool execution",
  inference: "Inference scheduling and admission control", evals: "Evaluation and release gates",
  security: "Prompt injection, authorization and tenancy", economics: "Cost attribution and unit economics",
  observability: "Observability, SLOs and silent failures",
};

export default function Book({ chapter }: { chapter: Chapter }) {
  return <section aria-label="Extended chapter">
    <div className="hr-label" role="presentation">The chapter in depth</div>
    <p className="kicker">{chapter.kicker} · {chapter.difficulty === "core" ? "core reading" : "advanced reading"} · {chapter.minutes} min</p>
    <h2 className="!mt-0 !border-none !text-2xl">{chapter.title}</h2>
    <p className="lede">{chapter.summary}</p>
    {chapter.intro.map((p, i) => <p key={i}>{p}</p>)}

    <h2>Key terms of this chapter</h2>
    <p>Textbooks hide vocabulary in margins. Here it is up front, because most design arguments die on vague words.</p>
    <dl className="card-grid mt-3">{chapter.concepts.map((c) => <div key={c.term} className="term-card">
      <dt>{c.term}{c.also && <span className="ml-1 text-xs font-normal text-muted-foreground">({c.also})</span>}</dt>
      <dd><strong>Plain:</strong> {c.plain}</dd>
      <dd className="mt-1"><strong>Precision:</strong> {c.detail}</dd>
    </div>)}</dl>

    {chapter.sections.map((s, i) => <section key={s.h}>
      <h2 className="chapter-h"><span className="chapter-no" aria-hidden>§{i + 1}</span>{s.h}</h2>
      {s.paras.map((p, j) => <p key={j}>{p}</p>)}
      {s.points && <ul>{s.points.map(([lead, rest]) => <li key={lead}><strong>{lead}.</strong> {rest}</li>)}</ul>}
      {s.aside && <Callout kind={s.aside.kind} title={s.aside.title}>{s.aside.body}</Callout>}
    </section>)}

    {chapter.example && <section>
      <h2>Worked example: {chapter.example.title}</h2>
      <p>{chapter.example.setup}</p>
      <ol className="steps">{chapter.example.steps.map((s, i) => <li key={i}><span>{s}</span></li>)}</ol>
      <Callout kind="tip" title="What this buys you">{chapter.example.outcome}</Callout>
    </section>}

    {chapter.patterns && <section>
      <h2>Design moves worth naming</h2>
      <p>Every one of these earns its name by making a failure impossible, not by sounding architectural.</p>
      <div className="card-grid">{chapter.patterns.map((p) => <PatternRow key={p.name} p={p} />)}</div>
    </section>}

    {chapter.antipatterns && <section>
      <h2>Anti-patterns and their counters</h2>
      <p>Named failures travel faster in reviews than named virtues. Quote them to stop arguments.</p>
      <div className="card-grid">{chapter.antipatterns.map((p) => <PatternRow key={p.name} p={p} bad />)}</div>
    </section>}

    {chapter.interview && <section>
      <h2>Interview and self-test</h2>
      <p>Answer out loud before opening each one. <Badge variant="outline">warm-up</Badge> <Badge variant="outline">core</Badge> <Badge variant="outline">hard</Badge> mark expected depth, not order.</p>
      {chapter.interview.map((qa) => <details key={qa.q}>
        <summary>{qa.q} <span className="ml-1"><Badge variant="secondary">{qa.level}</Badge></span></summary>
        <div className="mt-2 text-sm">{qa.a.split("\n").map((p, i) => <p key={i}>{p}</p>)}
          {qa.trap && <Callout kind="warn" title="The trap in this question">{qa.trap}</Callout>}
        </div>
      </details>)}
    </section>}

    <section>
      <h2>Chapter takeaways</h2>
      <aside className="callout callout-key">
        <p className="callout-title"><ListChecks className="size-4" aria-hidden />If you remember five things</p>
        <ol className="ml-5 list-decimal text-sm">{chapter.takeaways.map((t, i) => <li key={i}>{t}</li>)}</ol>
      </aside>
      <p className="text-sm text-muted-foreground"><CheckCircle2 className="mr-1 inline size-4 text-success" aria-hidden />Cross-check yourself with the knowledge check above, then apply the chapter in the <Link href="/grader/">design grader</Link> or a <Link href="/capstones/">capstone</Link>.</p>
    </section>
  </section>;
}

export function ChapterPager({ current }: { current: typeof MODULE_ORDER[number] }) {
  const i = MODULE_ORDER.indexOf(current);
  const prev = i > 0 ? MODULE_ORDER[i - 1] : null, next = i < MODULE_ORDER.length - 1 ? MODULE_ORDER[i + 1] : null;
  const link = (m: string, dir: "prev" | "next", label: string) => <Card className="h-full transition hover:border-primary"><CardContent className="flex items-center gap-3 p-4">
    {dir === "prev" ? <ArrowLeft className="size-4 shrink-0 text-muted-foreground" aria-hidden /> : null}
    <span className="min-w-0"><span className="block text-xs uppercase tracking-wide text-muted-foreground">{label} chapter</span><span className="block truncate font-semibold">{MODULE_NAMES[m]}</span></span>
    {dir === "next" ? <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden /> : null}
  </CardContent></Card>;
  return <nav aria-label="Chapter navigation" className="chunknav">
    {prev ? <Link href={`/modules/${prev}/`} data-slot="pager-prev">{link(prev, "prev", "Previous")}</Link> : <span />}
    {next ? <Link href={`/modules/${next}/`} data-slot="pager-next">{link(next, "next", "Next")}</Link> : <span />}
  </nav>;
}
