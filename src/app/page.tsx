import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DOMAINS, DOMAIN_META, ids } from "@/lib/domain-graph";
import { CAPSTONES } from "@/data/capstones";
import { CALCS } from "@/lib/calculators";
import { ADRS } from "@/data/adrs";
import { FIGS } from "@/data/figs";
import { Activity, BookMarked, Bot, Calculator, ClipboardCheck, Coins, Cpu, Database, Gauge, GitPullRequest, GraduationCap, Layers, ListChecks, Repeat, Scale, Shield, Siren, Trophy } from "lucide-react";
const DOMAIN_ICON: Record<string, typeof Gauge> = {
  "control-plane": Gauge, "rag-memory": Database, agents: Bot, idempotency: Repeat, inference: Cpu,
  evals: ClipboardCheck, security: Shield, economics: Coins, observability: Activity, "case-studies": Siren,
};
const figCount = Object.values(FIGS).reduce((n, list) => n + list.length, 0);
const stats = [
  [String(ids.length), "connected chapters"],
  [String(ADRS.length), "decision records"],
  [String(figCount + 12), "architecture diagrams"],
  [String(Object.keys(CAPSTONES).length), "capstone briefs"],
  [String(Object.keys(CALCS).length + 1), "live calculators"],
  ["5", "incident drills"],
];
const principles = [
  ["Failures before features", "Every chapter starts from what goes wrong. An AI feature that demos well and pages you at 3 a.m. has taught the same lesson twice, expensively — so each chapter opens with the incident class it prevents and closes with the drills that rehearse it."],
  ["Code decides, models propose", "Authority crosses the determinism boundary only on purpose, in a place you tested. Free-form text is not an access-control system: tool scopes, idempotency keys and admission control are code decisions, and the chapters show the exact seams where they live."],
  ["Numbers over vibes", "Calculators, confidence intervals and cost per successful task. Illustrative figures are labeled as such; checked claims show their sources and dates; and every roadmap argument in the book ends with a number both sides can recompute."],
  ["Decisions are records", "Sixteen ADRs capture the reasoning behind the architecture — context, decision, consequences, alternatives that lost — because “why is it built this way?” deserves a link, not an archaeology project."],
];
const howTo = [
  ["Read a chapter", "Each module is a lesson plan plus a full textbook chapter: key terms, long-form sections, architecture diagrams, a worked example, named patterns, anti-patterns, and interview questions with the traps marked. The “on this page” rail keeps the long ones navigable."],
  ["Study the diagrams", "Three to four mermaid diagrams per chapter — request paths, state machines, admission flows, containment zones — each with a caption that teaches. If you can redraw them from memory, you understood the chapter."],
  ["Read the decision records", "The ADRs are the system’s memory: why routing is config, why tool calls carry keys, why the cache is partitioned. Each links back to the chapter that implements it, with the alternatives that lost written down honestly."],
  ["Move a slider", "The calculators, the trade-off arena, and the KV-cache lab let you break an assumption in ten seconds, which beats arguing about it in a review for a week."],
  ["Survive a drill", "Five incident drills give you evidence, choices and a postmortem. The first time a retry double-charges someone should be simulated, not shipped."],
  ["Design a capstone", "Nine briefs with invented constraints: sketch, grade yourself against the rubric, then compare with the reference design."],
];
export default function Home() {
  return <>
    <section className="hero">
      <p className="byline">A working textbook by <Link href="/about/">Sean Wong</Link></p>
      <h1>Design AI systems that fail safely</h1>
      <p className="lede !text-inherit opacity-90">Nine connected chapters on the machine around the model — control plane, retrieval, agents, idempotency, inference, evaluation, security, economics and observability — with {figCount + 12} architecture diagrams, {ADRS.length} decision records, live calculators, incident drills and capstone briefs. Written for engineers who have to defend the design, not just ship the demo.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild><Link href="/paths/" data-slot="cta">Choose a learning path</Link></Button>
        <Button asChild variant="outline"><Link href="/modules/control-plane/" data-slot="cta2">Start with chapter one</Link></Button>
        <Button asChild variant="ghost"><Link href="/adr/" data-slot="cta3">Browse the decision records</Link></Button>
        <Button asChild variant="ghost"><Link href="/glossary/" data-slot="cta4">Glossary</Link></Button>
      </div>
      <h2 className="path-title">Follow one request, and see what has to hold</h2>
      <ol className="path">{([["control-plane", "Route", "Which version answers?"], ["retrieval", "Retrieve", "Is the evidence right?"], ["agents", "Act", "What may it do?"], ["evals", "Verify", "Is the result good?"], ["observability", "Observe", "Would you know if not?"]] as const).map(([s, t, q]) => <li key={s}><Link href={`/modules/${s}/`} data-slot="path"><strong>{t}</strong><span>{q}</span></Link></li>)}</ol>
      <div className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">{stats.map(([n, l]) => <div key={l} className="hero-stat"><strong>{n}</strong><span>{l}</span></div>)}</div>
    </section>

    <Link href="/field-guide/" data-slot="guide" className="tile"><span className="tile-title block">Something already broken? Open the failure field guide</span><span className="tile-desc block">Nine symptoms with likely causes and first moves, plus a pilot-to-production checklist.</span></Link>

    <div className="hr-label" role="presentation">The thesis</div>
    <div className="card-grid">{principles.map(([t, d]) => <Card key={t} className="h-full"><CardHeader><CardTitle className="text-base">{t}</CardTitle><CardDescription>{d}</CardDescription></CardHeader></Card>)}</div>

    <div className="hr-label" role="presentation">The nine chapters</div>
    <p>Domains are prerequisites, not labels: the graph below is the order the material assumes. Start anywhere, but the later chapters cite the earlier ones heavily — the drills and capstones at the end assume all of them.</p>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">{ids.map((i) => {
      const Icon = DOMAIN_ICON[i] ?? Layers, [name, deps] = DOMAINS[i], meta = DOMAIN_META[i];
      return <Link data-slot="domain" key={i} href={`/domains/${i}/`}>
        <Card className="h-full transition hover:border-primary hover:-translate-y-0.5"><CardHeader>
          <CardTitle className="flex items-center gap-2.5 text-base"><span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary"><Icon className="size-4" /></span>{name}</CardTitle>
          <CardDescription>{meta.tagline}</CardDescription>
          <p className="mt-2 text-xs text-muted-foreground">{deps.length ? `Needs: ${deps.map((d) => DOMAINS[d][0]).join(" · ")}` : "No prerequisites — begin here"} · {meta.outcomes.length} stated outcomes</p>
        </CardHeader></Card>
      </Link>;
    })}</div>

    <div className="hr-label" role="presentation">How to use this book</div>
    <div className="grid gap-4 sm:grid-cols-2">{howTo.map(([t, d], i) => <Card key={t} className="h-full"><CardHeader>
      <p className="text-xs font-bold text-primary">STEP {i + 1}</p><CardTitle className="text-base">{t}</CardTitle><CardDescription>{d}</CardDescription>
    </CardHeader></Card>)}</div>

    <div className="hr-label" role="presentation">Where else to go</div>
    <div className="card-grid">
      <Link href="/paths/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><GraduationCap className="size-4 text-primary" />Learning paths</CardTitle><CardDescription>Five roles, each an ordered route through chapters and drills, with reading progress saved in your browser.</CardDescription></CardHeader></Card></Link>
      <Link href="/adr/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><GitPullRequest className="size-4 text-primary" />Decision records</CardTitle><CardDescription>{ADRS.length} ADRs with context, consequences and the alternatives that lost — the reasoning behind every mechanism the book teaches, superseded records included.</CardDescription></CardHeader></Card></Link>
      <Link href="/capstones/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Trophy className="size-4 text-primary" />Capstones</CardTitle><CardDescription>Nine invented briefs: multi-tenant copilot, voice agent, research agent, extraction pipeline, coding assistant, inference platform, payments, clinical intake, search replatform.</CardDescription></CardHeader></Card></Link>
      <Link href="/arena/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Scale className="size-4 text-primary" />Trade-off arena</CardTitle><CardDescription>Sliders that flip your conclusions: host vs self-host, single vs multi-agent, and the comparison table behind them.</CardDescription></CardHeader></Card></Link>
      <Link href="/labs/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Calculator className="size-4 text-primary" />Calculators</CardTitle><CardDescription>GPU capacity, latency budgets, token costs, break-even, KV-cache bytes, SLO error budgets — every formula shown, all inputs yours.</CardDescription></CardHeader></Card></Link>
      <Link href="/glossary/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><BookMarked className="size-4 text-primary" />Glossary</CardTitle><CardDescription>Every term the chapters lean on, with a plain-language line and a precision line, linked back to its chapter.</CardDescription></CardHeader></Card></Link>
      <Link href="/cases/grounding/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Siren className="size-4 text-primary" />Incident drills</CardTitle><CardDescription>Five evidence-to-postmortem drills: destructive retry, the $47K grounding regression, contradiction, silent drift, overload collapse.</CardDescription></CardHeader></Card></Link>
      <Link href="/references/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><ListChecks className="size-4 text-primary" />References</CardTitle><CardDescription>An annotated bibliography: the papers, guides and standards the book leans on, marked where a claim was checked against the source.</CardDescription></CardHeader></Card></Link>
    </div>
    <div className="hr-label" role="presentation">About the author</div>
    <div className="author tile"><span className="monogram" aria-hidden>SW</span><div>
      <p><strong>Sean Wong</strong> is an Enterprise Architect, AI-Native Full-Stack Developer and ACTA-certified Technical Trainer in Singapore, working where agentic AI engineering meets cybersecurity operations.</p>
      <p><Link href="/about/">How that work shapes this book</Link></p></div></div>
    <p className="mt-8 text-sm text-muted-foreground">Every calculation, price and incident figure on this site is illustrative unless a page cites a checked claim — the collapsible at the top of each chapter lists what was verified against its source, and when. The site is static HTML, built for GitHub Pages.</p>
  </>;
}
