"use client";
import Link from "next/link";
import { CAPSTONES } from "@/data/capstones";
import { MODULE_META } from "@/data/meta";
import { DOMAIN_META } from "@/lib/domain-graph";
import { FlowPanel } from "@/components/flow";
import { Pager } from "@/components/cards";

export default function Capstones() {
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / Capstones</div>
    <span className="kicker reveal">Black belt · mastery</span>
    <h1 className="pagetitle reveal">The capstones</h1>
    <p className="lede reveal">Nine invented briefs with invented constraints — each one graded on the criteria a design review would
      actually press on. Sketch your answer before opening the reference flow.</p>
    <div className="grid g2" style={{ marginTop: 26 }}>
      {Object.entries(CAPSTONES).map(([id, cp]) => (
        <details className="adr-item reveal" key={id}>
          <summary>
            <span className="id">🏗️</span><span className="ttl">{cp.title}</span>
            <span className="caret muted">▸</span>
          </summary>
          <div className="body">
            <div className="chips" style={{ marginTop: 0 }}><Link href={`/capstones/${id}/`} className="chip iris">open the full capstone page →</Link></div>
            <p style={{ margin: "10px 0", color: "var(--ink2)" }}>{cp.brief}</p>
            <h4>Invented constraints</h4>
            <ul>{cp.constraints.map((c) => <li key={c}>{c}</li>)}</ul>
            <h4>Domains in play</h4>
            <div className="chips" style={{ margin: "6px 0" }}>
              {cp.domains.map((d) => <span className="chip iris" key={d}>{DOMAIN_META[d]?.tagline ?? MODULE_META[d]?.title ?? d}</span>)}
            </div>
            {cp.flow ? <FlowPanel title="Reference flow" src={cp.flow} /> : null}
            <h4>Decisions the reference makes</h4>
            <ul>{cp.decisions.map((c) => <li key={c}>{c}</li>)}</ul>
            <h4>What a review would grade</h4>
            <ul>{cp.graded.map((c) => <li key={c}>{c}</li>)}</ul>
            <div className="btnrow"><Link className="btn small ghost" href="/grader/">Grade yourself with the design grader →</Link></div>
          </div>
        </details>
      ))}
    </div>
    <Pager prev={["/drills/", "Incident drills"]} next={["/decisions/", "Decision records"]} />
    <p className="small muted">All figures and constraints are invented for practice. Sharpen the trade-offs in the <Link href="/arena/">arena</Link>.</p>
  </>;
}
