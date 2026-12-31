"use client";
import Link from "next/link";
import { useState } from "react";
import { FlowPanel } from "@/components/flow";
import { useProgress } from "@/lib/progress";
import { CASE_META } from "@/lib/case-registry";
import { MODULE_META } from "@/data/meta";

export interface DrillPlayerProps {
  id: string;
  evidence: string;
  steps: [string, string[], number, string][];
  postmortem: [string, string][];
  diagrams: string[];
  fix: string;
  broken?: string;
}

export default function DrillPlayer({ id, evidence, steps, postmortem, diagrams, fix, broken }: DrillPlayerProps) {
  const meta = CASE_META[id];
  const progress = useProgress();
  const [picks, setPicks] = useState<Record<number, number>>({});
  const answered = Object.keys(picks).length;
  const correct = steps.filter((s, i) => picks[i] === s[2]).length;
  const done = answered === steps.length && steps.length > 0;
  const best = progress.mounted ? progress.data.drills[id] : undefined;
  const claimable = done && (best === undefined || correct > best);
  const hall = id === "retry" ? "idempotency" : id === "queue" ? "inference" : id === "drift" ? "evals" : "retrieval";

  const answer = (si: number, oi: number) => {
    if (picks[si] !== undefined) return;
    setPicks((p) => ({ ...p, [si]: oi }));
  };

  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / <Link href="/drills/">Drills</Link> / {meta?.title ?? id}</div>
    <span className="kicker reveal">Incident drill</span>
    <h1 className="pagetitle reveal">{meta?.icon} {meta?.title ?? id}</h1>
    <p className="lede reveal">{meta?.subtitle}.</p>
    <div className="notice reveal"><b>Fictional scenario.</b> All figures are illustrative — the drill is a teaching instrument, not a war story.</div>

    <div className="drill-score" role="status">
      <span className="small"><strong>Score:</strong> {correct} / {steps.length}</span>
      <span className="xpbar" style={{ flex: 1 }}><i style={{ width: `${steps.length ? Math.round((answered / steps.length) * 100) : 0}%` }} /></span>
      <span className="small muted">{done ? "drill complete" : best !== undefined ? `best recorded: ${best}/${steps.length}` : "answer in order — evidence first"}</span>
    </div>

    <div className="figpanel reveal">
      <div className="fighd"><b>The evidence</b><span className="evidence-tag">fictional scenario · illustrative figures</span></div>
      <pre className="evidence" style={{ margin: 0, border: 0, borderRadius: 0 }}>{evidence.replace(/^FICTIONAL SCENARIO[^\n]*\n/, "")}</pre>
    </div>
    {diagrams.map((d, i) => <FlowPanel key={i} title={i === 0 && d.startsWith("stateDiagram") ? "Recovery state machine" : `Diagram ${i + 1}`} src={d} />)}

    <div className="section narrow" style={{ marginTop: 30 }}>
      <h2 className="sect reveal" style={{ fontSize: 24 }}>Walk the response</h2>
      {steps.map(([q, options, bestIdx, why], i) => {
        const pick = picks[i];
        const answeredStep = pick !== undefined;
        return (
          <div className="drill-step reveal" key={i}>
            <span className="num">decision {i + 1} of {steps.length}</span>
            <div className="q">{q}</div>
            <div className="opts" role="group" aria-label={q}>
              {options.map((o, oi) => {
                const state = !answeredStep ? "" : oi === bestIdx ? " correct" : oi === pick ? " wrong" : "";
                return (
                  <button key={oi} className={`opt${state}`} disabled={answeredStep}
                    aria-pressed={pick === oi}
                    onClick={() => answer(i, oi)}>{o}</button>
                );
              })}
            </div>
            {answeredStep ? (
              <div className="explain"><strong>{pick === bestIdx ? "✓ Correct." : "✗ Not this time."}</strong> {why}</div>
            ) : null}
          </div>
        );
      })}
      {done ? (
        <div id="drillEnd">
          {(() => {
            const pct = Math.round((correct / steps.length) * 100);
            return (
              <div className={`callout ${pct >= 75 ? "tip" : pct >= 50 ? "example" : "warn"}`}>
                <div className="t">Drill complete — {correct}/{steps.length} ({pct}%)</div>
                {pct >= 75
                  ? "Clean response. You contained the effect before diagnosing, and verified outside the agent. That instinct is the whole curriculum."
                  : pct >= 50
                    ? "Solid instincts with a wobble. Re-read the evidence panel: the target system's own records outrank any agent's summary."
                    : "Walk the postmortem below, then run the drill again — the ordering (contain → mitigate → recover → verify) is the lesson."}
              </div>
            );
          })()}
          <h3 style={{ marginTop: 22 }}>Postmortem</h3>
          <div className="pm-table">{postmortem.map(([k, v]) => <div className="pm-row" key={k}><div className="k">{k}</div><div className="v">{v}</div></div>)}</div>
          {broken ? (
            <>
              <h3 style={{ marginTop: 22 }}>{id === "contradiction" ? "Conflict-resolution code" : "The broken code"}</h3>
              <pre className="code">{broken}</pre>
            </>
          ) : null}
          <div className="callout example"><div className="t">The fix, in design terms</div>{fix}</div>
          {claimable && progress.mounted
            ? <button className="btn primary" onClick={() => progress.recordDrill(id, correct)}>Record drill XP ({Math.max(10, correct * 6)} XP)</button>
            : best !== undefined && progress.mounted ? <div className="small muted">Best score recorded: {best}/{steps.length}.</div> : null}
        </div>
      ) : null}
    </div>

    <div className="pager">
      <Link href="/drills/" className="prev"><span className="dir">◀ all drills</span><span className="pt">The incident drills</span></Link>
      <Link href={`/halls/${hall}/`} className="next"><span className="dir">the theory ▶</span><span className="pt">{MODULE_META[hall]?.title}</span></Link>
    </div>
  </>;
}
