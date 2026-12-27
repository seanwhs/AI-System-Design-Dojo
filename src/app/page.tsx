import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DOMAINS, DOMAIN_META, ids } from "@/lib/domain-graph";
import { CAPSTONES } from "@/data/capstones";
import { CLAIMS } from "@/data/claims";
import { CALCS } from "@/lib/calculators";
import { Activity, BookMarked, Bot, Calculator, ClipboardCheck, Coins, Cpu, Database, Gauge, GraduationCap, Layers, Repeat, Scale, Shield, Siren, Trophy } from "lucide-react";
const DOMAIN_ICON: Record<string, typeof Gauge> = {
  "control-plane": Gauge, "rag-memory": Database, agents: Bot, idempotency: Repeat, inference: Cpu,
  evals: ClipboardCheck, security: Shield, economics: Coins, observability: Activity, "case-studies": Siren,
};
const stats = [
  [String(ids.length), "connected chapters"], [String(Object.keys(CAPSTONES).length), "capstone briefs"],
  [String(Object.keys(CALCS).length + 1), "live calculators"], ["3", "incident drills"], [String(CLAIMS.length), "checked claims cited"],
];
const principles = [
  ["Failures before features", "Every chapter starts from what goes wrong. An AI feature that demos well and pages you at 3 a.m. has taught the same lesson twice, expensively."],
  ["Code decides, models propose", "Authority crosses the determinism boundary only on purpose, in a place you tested. Free-form text is not an access-control system."],
  ["Numbers over vibes", "Calculators, confidence intervals and cost per success. Illustrative figures are labeled as such; checked claims show their sources and dates."],
];
const howTo = [
  ["Read a chapter", "Each module is a lesson plan plus a full textbook chapter: key terms, long-form sections, a worked example, named patterns, anti-patterns, and interview questions with the traps marked."],
  ["Move a slider", "The calculators, the trade-off arena, and the KV-cache lab let you break an assumption in ten seconds, which beats arguing about it in a review for a week."],
  ["Survive a drill", "Incident drills give you evidence, choices and a postmortem. The first time a retry double-charges someone should be simulated, not shipped."],
  ["Design a capstone", "Seven briefs with invented constraints: sketch, grade yourself against the rubric, then compare with the reference design."],
];
export default function Home() {
  return <>
    <section className="hero">
      <Badge variant="secondary">Production AI engineering · a working textbook</Badge>
      <h1>Design AI systems that fail safely</h1>
      <p className="lede !text-inherit opacity-90">Nine connected chapters on the machine around the model — control plane, retrieval, agents, idempotency, inference, evaluation, security, economics and observability — with live calculators, incident drills and capstone briefs. Written for engineers who have to defend the design, not just ship the demo.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild><Link href="/paths/" data-slot="cta">Choose a learning path</Link></Button>
        <Button asChild variant="outline"><Link href="/modules/control-plane/" data-slot="cta2">Start with chapter one</Link></Button>
        <Button asChild variant="ghost"><Link href="/glossary/" data-slot="cta3">Browse the glossary</Link></Button>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-5">{stats.map(([n, l]) => <div key={l} className="hero-stat"><strong>{n}</strong><span>{l}</span></div>)}</div>
    </section>

    <div className="hr-label" role="presentation">The thesis</div>
    <div className="card-grid">{principles.map(([t, d]) => <Card key={t} className="h-full"><CardHeader><CardTitle className="text-base">{t}</CardTitle><CardDescription>{d}</CardDescription></CardHeader></Card>)}</div>

    <div className="hr-label" role="presentation">The nine chapters</div>
    <p>Domains are prerequisites, not labels: the graph below is the order the material assumes. Start anywhere, but the later chapters cite the earlier ones heavily.</p>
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
      <Link href="/capstones/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Trophy className="size-4 text-primary" />Capstones</CardTitle><CardDescription>Seven invented briefs: multi-tenant copilot, voice agent, research agent, extraction pipeline, coding assistant, inference platform, payments.</CardDescription></CardHeader></Card></Link>
      <Link href="/arena/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Scale className="size-4 text-primary" />Trade-off arena</CardTitle><CardDescription>Sliders that flip your conclusions: host vs self-host, single vs multi-agent, and the comparison table behind them.</CardDescription></CardHeader></Card></Link>
      <Link href="/labs/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Calculator className="size-4 text-primary" />Calculators</CardTitle><CardDescription>GPU capacity, latency budgets, token costs, break-even, KV-cache bytes — every formula shown, all inputs yours.</CardDescription></CardHeader></Card></Link>
      <Link href="/glossary/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><BookMarked className="size-4 text-primary" />Glossary</CardTitle><CardDescription>Every term the chapters lean on, with a plain-language line and a precision line, linked back to its chapter.</CardDescription></CardHeader></Card></Link>
      <Link href="/cases/grounding/"><Card className="h-full transition hover:border-primary"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Siren className="size-4 text-primary" />Incident drills</CardTitle><CardDescription>Read evidence, make calls, get scored, compare the postmortem. The $47K grounding regression is a good first scare.</CardDescription></CardHeader></Card></Link>
</div>
    <p className="mt-8 text-sm text-muted-foreground">Every calculation, price and incident figure on this site is illustrative unless a page cites a checked claim — the collapsible at the top of each chapter lists what was verified against its source, and when. The site is static HTML, built for GitHub Pages.</p>
  </>;
}
