"use client";
import Link from "next/link";
import { useState } from "react";
import { ADRS } from "@/data/adrs";
import { MODULE_META, moduleOrder } from "@/data/meta";
import { Pager } from "@/components/cards";

const statusChip = (s: string) => (s === "accepted" ? "jade" : s === "proposed" ? "blue" : "amber");

export default function Decisions() {
  const [filter, setFilter] = useState("all");
  const modulesWith = moduleOrder.filter((m) => ADRS.some((a) => a.modules.includes(m)));
  const visible = ADRS.filter((a) => filter === "all" || a.modules.includes(filter));
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / Decisions</div>
    <span className="kicker reveal">Architecture decision records</span>
    <h1 className="pagetitle reveal">The decision records</h1>
    <p className="lede reveal">Sixteen records for the system this textbook describes — context, decision, consequences, and the
      alternatives that lost. ADRs are immutable once accepted: changing a decision means writing a new record.</p>
    <div className="adr-filters">
      <button className={`chip${filter === "all" ? " iris" : ""}`} onClick={() => setFilter("all")}>all ({ADRS.length})</button>
      {modulesWith.map((m) => (
        <button key={m} className={`chip${filter === m ? " iris" : ""}`} onClick={() => setFilter(m)}>
          {MODULE_META[m]?.title}
        </button>
      ))}
    </div>
    <div>
      {visible.map((a) => (
        <details className="adr-item reveal" key={a.slug}>
          <summary>
            <span className="id">ADR-{a.id}</span><span className="ttl">{a.title}</span>
            <span className={`chip ${statusChip(a.status)}`}>{a.status}</span><span className="caret muted">▸</span>
          </summary>
          <div className="body">
            <div className="small muted mono" style={{ marginTop: 8 }}>
              {a.date} · deciders: {a.deciders.join(", ")}
              {a.supersedes ? ` · supersedes ADR-${a.supersedes}` : ""}{a.supersededBy ? ` · superseded by ADR-${a.supersededBy}` : ""}
            </div>
            <h4>Context</h4>
            {a.context.map((p, i) => <p className="small" style={{ color: "var(--ink2)", margin: "6px 0" }} key={i}>{p}</p>)}
            <h4>Decision</h4>
            {a.decision.map((p, i) => <p className="small" style={{ color: "var(--ink2)", margin: "6px 0" }} key={i}>{p}</p>)}
            <div className="grid g2" style={{ margin: "14px 0" }}>
              <div className="pat plus"><div className="name">Gains<span className="sig">accepted</span></div>
                <ul style={{ paddingLeft: 16, margin: "8px 0 0", fontSize: 13.5, color: "var(--ink2)" }}>
                  {a.consequences.gains.map((g, i) => <li style={{ margin: "4px 0" }} key={i}>{g}</li>)}
                </ul></div>
              <div className="pat minus"><div className="name">Pains<span className="sig">accepted</span></div>
                <ul style={{ paddingLeft: 16, margin: "8px 0 0", fontSize: 13.5, color: "var(--ink2)" }}>
                  {a.consequences.pains.map((g, i) => <li style={{ margin: "4px 0" }} key={i}>{g}</li>)}
                </ul></div>
            </div>
            <h4>Alternatives that lost</h4>
            {a.alternatives.map((alt) => <div className="adr-alt" key={alt.name}><b>{alt.name}</b> — {alt.whyNot}</div>)}
            {a.consult ? <>
              <h4>Consulted</h4>
              <div className="small muted">{a.consult.join(" · ")}</div>
            </> : null}
            <div className="chips">
              {a.modules.map((m) => <span className="chip" key={m}>{MODULE_META[m]?.title ?? m}</span>)}
              <Link href={`/adr/${a.slug}/`} className="chip iris" style={{ cursor: "pointer" }}>open full record →</Link>
              {a.related.map((r) => <span className="chip iris" key={r}>related ADR-{r}</span>)}
            </div>
          </div>
        </details>
      ))}
    </div>
    <Pager prev={["/capstones/", "Capstones"]} next={["/arena/", "The trade-off arena"]} />
    <p className="small muted">Deciders are roles, not names. Dates use ISO format. Full records live at <Link href="/adr/">/adr/</Link> with per-record pages.</p>
  </>;
}
