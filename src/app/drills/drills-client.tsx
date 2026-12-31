"use client";
import Link from "next/link";
import { CASES, CASE_IDS, CASE_META } from "@/lib/case-registry";
import { Pager } from "@/components/cards";
import { useProgress } from "@/lib/progress";

export default function DrillsClient() {
  const progress = useProgress();
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / Drills</div>
    <span className="kicker reveal">Brown belt · incident drills</span>
    <h1 className="pagetitle reveal">The incident drills</h1>
    <p className="lede reveal">Five fictional-but-faithful incidents. Read the evidence, answer the on-call questions, and get scored —
      then read the postmortem that explains what the dashboards refused to show.</p>
    <div className="grid g3" style={{ marginTop: 26 }}>
      {CASE_IDS.map((id) => {
        const d = CASE_META[id];
        if (!d) return null;
        const c = CASES[id];
        if (!c) return null;
        const done = progress.mounted ? progress.data.drills[id] : undefined;
        return (
          <div className="card hallcard reveal" key={id}>
            {done !== undefined && progress.mounted ? <span className="readmark">✓ {done}/{c.steps.length}</span> : null}
            <div className="ic">{d.icon}</div>
            <h3><Link href={`/drills/${id}/`}>{d.title}</Link></h3>
            <p>{d.subtitle}</p>
            <div className="chips">
              <span className="chip">{c.steps.length} decisions</span>
              <span className="chip iris">scored</span>
              <span className="chip amber">postmortem</span>
            </div>
          </div>
        );
      })}
    </div>
    {progress.mounted && Object.keys(progress.data.drills).length > 0 ? (
      <div className="notice reveal" style={{ marginTop: 20 }}>
        <b>Your drill record.</b>{" "}
        {CASE_IDS.filter((id) => progress.data.drills[id] !== undefined && CASE_META[id] && CASES[id]).map((id) => `${CASE_META[id]!.title}: ${progress.data.drills[id]}/${CASES[id]!.steps.length}`).join(" · ")}
        {" — "}best scores live in your browser only.
      </div>
    ) : null}
    <Pager prev={["/halls/observability/", "Hall 9: Observability"]} next={["/capstones/", "Capstones"]} />
  </>;
}
