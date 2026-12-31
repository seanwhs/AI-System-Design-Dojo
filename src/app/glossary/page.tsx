"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FOUNDATION_TERMS } from "@/data/foundations";
import { MODULE_META, moduleOrder } from "@/data/meta";
import { BOOKS } from "@/lib/search";
import { Pager } from "@/components/cards";

interface Term { term: string; also?: string; plain: string; detail?: string; src: string }

export default function Glossary() {
  const [q, setQ] = useState("");
  const terms = useMemo<Term[]>(() => {
    const list: Term[] = [
      ...FOUNDATION_TERMS.map((t) => ({ term: t.term, plain: t.plain, src: "Foundations" })),
      ...moduleOrder.flatMap((mid) => {
        const bk = BOOKS[mid];
        const src = MODULE_META[mid]?.title ?? mid;
        return (bk?.concepts ?? []).map((c) => ({ term: c.term, also: c.also, plain: c.plain, detail: c.detail, src }));
      }),
    ];
    return list.sort((a, b) => a.term.toLowerCase().localeCompare(b.term.toLowerCase()));
  }, []);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = terms.filter((t) => words.every((w) => `${t.term} ${t.plain} ${t.also ?? ""} ${t.detail ?? ""}`.toLowerCase().includes(w)));
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / Glossary</div>
    <span className="kicker reveal">{terms.length} terms</span>
    <h1 className="pagetitle reveal">The glossary</h1>
    <p className="lede reveal">Every key term from the foundations and all nine halls. Words shape understanding — agree on them early.</p>
    <div className="gloss-controls">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="filter terms… (e.g. recall, gate, cache)" aria-label="Filter terms" />
      <span className="chip">{visible.length} of {terms.length} shown</span>
    </div>
    <div className="gloss-grid">
      {visible.map((t) => (
        <div className="gloss-card reveal" key={t.term}>
          <div className="term">{t.term}</div>
          {t.also ? <div className="mono small muted" style={{ marginTop: 2 }}>also: {t.also}</div> : null}
          <div className="plain">{t.plain}</div>
          {t.detail ? (
            <details style={{ marginTop: 6 }}>
              <summary style={{ cursor: "pointer", color: "var(--iris)", fontSize: 12.5, fontWeight: 600 }}>the detail</summary>
              <p className="small muted" style={{ margin: "6px 0 0" }}>{t.detail}</p>
            </details>
          ) : null}
          <div className="chips" style={{ marginTop: 8 }}><span className="chip">{t.src}</span></div>
        </div>
      ))}
    </div>
    <Pager prev={["/arena/", "Trade-off arena"]} next={["/grading/", "The grading hall"]} />
  </>;
}
