"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MODULE_NAMES, MODULE_ORDER } from "@/components/book";
import { chapter as controlPlane } from "@/data/control-plane-book";
import { chapter as retrieval } from "@/data/retrieval-book";
import { chapter as agents } from "@/data/agents-book";
import { chapter as idempotency } from "@/data/idempotency-book";
import { chapter as inference } from "@/data/inference-book";
import { chapter as evals } from "@/data/evals-book";
import { chapter as security } from "@/data/security-book";
import { chapter as economics } from "@/data/economics-book";
import { chapter as observability } from "@/data/observability-book";
import type { Chapter, Concept } from "@/data/chapter";

const CHAPTERS: [Chapter, string][] = [
  [controlPlane, MODULE_ORDER[0]], [retrieval, MODULE_ORDER[1]], [agents, MODULE_ORDER[2]], [idempotency, MODULE_ORDER[3]],
  [inference, MODULE_ORDER[4]], [evals, MODULE_ORDER[5]], [security, MODULE_ORDER[6]], [economics, MODULE_ORDER[7]], [observability, MODULE_ORDER[8]],
];
const TERMS: (Concept & { module: string })[] = CHAPTERS.flatMap(([ch, m]) => ch.concepts.map((c) => ({ ...c, module: m })));

export default function Glossary() {
  const [q, set] = useState("");
  const letters = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = (s: string) => words.every((w) => s.toLowerCase().includes(w));
    const seen = new Map<string, (typeof TERMS)[number]>();
    for (const t of TERMS.filter((t) => !words.length || hit(`${t.term} ${t.also ?? ""} ${t.plain} ${t.detail}`)))
      if (!seen.has(t.term.toLowerCase())) seen.set(t.term.toLowerCase(), t);
    const groups = new Map<string, typeof TERMS>();
    for (const t of [...seen.values()].sort((a, b) => a.term.localeCompare(b.term))) {
      const k = t.term[0]?.toUpperCase() ?? "?";
      groups.set(k, [...(groups.get(k) ?? []), t]);
    }
    return [...groups.entries()];
  }, [q]);
  return <>
    <p className="kicker">Reference</p>
    <h1>The glossary</h1>
    <p className="lede">Every bold term this book leans on, in one place. The plain line is what you would say in a design review; the precision line is what an auditor would demand. If two engineers on your team use a term from this page to mean different things, that is not a communication problem — that is a design defect waiting to happen.</p>
    <label className="!mb-6 mt-2">
      <Input type="search" aria-label="Filter glossary terms" placeholder="Filter: idempotency, burn rate, RRF…" value={q} onChange={(e) => set(e.target.value)} className="w-full" />
    </label>
    <p aria-live="polite">{letters.reduce((n, [, ts]) => n + ts.length, 0)} of {TERMS.length} terms shown.</p>
    {letters.map(([letter, ts]) => <section key={letter}>
      <h2 className="!mt-6">{letter}</h2>
      <div className="card-grid">{ts.map((t) => <Card key={`${t.module}-${t.term}`} className="h-full"><CardHeader>
        <CardTitle className="text-base">{t.term}{t.also && <span className="ml-1.5 text-sm font-normal text-muted-foreground">also {t.also}</span>}</CardTitle>
        <CardDescription className="flex flex-col gap-1.5">
          <span><strong className="text-foreground">Plain:</strong> {t.plain}</span>
          <span><strong className="text-foreground">Precision:</strong> {t.detail}</span>
          <Badge variant="outline" className="mt-1.5 w-fit"><Link className="hover:underline" href={`/modules/${t.module}/`}>{MODULE_NAMES[t.module]} →</Link></Badge>
        </CardDescription>
      </CardHeader></Card>)}</div>
    </section>)}
    {letters.length === 0 && <p>No term matches. Try “idempotency”, “recall”, “canary”, “SLO”, “trifecta”.</p>}
  </>;
}
