"use client";
import Link from "next/link";
import { useState } from "react";
import { HEAD, ROWS } from "@/data/arena";
import { agents, hosting } from "@/lib/arena";
import { Pager } from "@/components/cards";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

function Slider({ label, value, set, min, max, step = 1 }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number }) {
  return (
    <div className="sliderrow" style={{ maxWidth: 480 }}>
      <span style={{ minWidth: 150 }}>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} aria-label={label} />
      <output>{fmt(value)}</output>
    </div>
  );
}

function BreakEvenCards() {
  const [req, setReq] = useState(1_000_000), [fixed, setFixed] = useState(8000);
  const [steps, setSteps] = useState(8), [workers, setWorkers] = useState(2), [handoff, setHandoff] = useState(3000);
  const h = hosting(req, 5, fixed, 1), a = agents(steps, 2000, 1000, workers, handoff);
  return (
    <div className="grid g2" style={{ margin: "22px 0" }}>
      <div className="card reveal">
        <h3>Hosted or self-hosted</h3>
        <p>Move the assumptions and watch the cheaper option change. Assumes $5 hosted and $1 self-hosted variable cost per 1,000 requests, equal quality and enough capacity.</p>
        <div style={{ margin: "12px 0", display: "grid", gap: 8 }}>
          <Slider label="Requests / month" value={req} set={setReq} min={0} max={5_000_000} step={100_000} />
          <Slider label="Fixed cost $" value={fixed} set={setFixed} min={1000} max={30000} step={1000} />
        </div>
        <div className="readouts" aria-live="polite">
          <div className="readout"><b>${fmt(h.hosted)}</b><span>hosted</span></div>
          <div className="readout"><b>${fmt(h.self)}</b><span>self-hosted</span></div>
          <div className="readout"><b>{h.hosted === h.self ? "tie" : h.hosted < h.self ? "hosted" : "self"}</b><span>cheaper here</span></div>
        </div>
      </div>
      <div className="card reveal">
        <h3>Single or multiple agents</h3>
        <p>Input tokens only, with 2,000 on a first call and 1,000 added per step. It says nothing about success rate.</p>
        <div style={{ margin: "12px 0", display: "grid", gap: 8 }}>
          <Slider label="Total steps" value={steps} set={setSteps} min={1} max={30} />
          <Slider label="Workers" value={workers} set={setWorkers} min={2} max={6} />
          <Slider label="Handoff tokens" value={handoff} set={setHandoff} min={0} max={20000} step={500} />
        </div>
        <div className="readouts" aria-live="polite">
          <div className="readout"><b>{fmt(a.single)}</b><span>single agent</span></div>
          <div className="readout"><b>{fmt(a.multi)}</b><span>multiple agents</span></div>
          <div className="readout"><b>{a.single === a.multi ? "tie" : a.single < a.multi ? "single" : "multi"}</b><span>fewer tokens</span></div>
        </div>
      </div>
    </div>
  );
}

export default function Arena() {
  const [q, setQ] = useState("");
  const rows = ROWS.filter((r) => !q || r.join(" ").toLowerCase().includes(q.toLowerCase()));
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / Arena</div>
    <span className="kicker reveal">Trade-offs</span>
    <h1 className="pagetitle reveal">The trade-off arena</h1>
    <p className="lede reveal">Sixteen engineering standoffs. The winning move is rarely “the better option” — it is knowing which
      boundary to measure so the decision can defend itself.</p>
    <BreakEvenCards />
    <div className="gloss-controls">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="filter standoffs… (e.g. cache, agent, eval)" aria-label="Filter standoffs" />
    </div>
    <div className="tblwrap reveal">
      <table className="tbl" style={{ border: 0 }}>
        <thead><tr>{HEAD.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              <td style={{ fontWeight: 600, color: "var(--ink)" }}>{r[0]}</td>
              {r.slice(1).map((c, i) => <td key={i}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <Pager prev={["/decisions/", "Decision records"]} next={["/glossary/", "Glossary"]} />
  </>;
}
