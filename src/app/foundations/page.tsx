"use client";
import Link from "next/link";
import { FOUNDATIONS } from "@/data/foundations";
import { Pager } from "@/components/cards";
import { useProgress } from "@/lib/progress";

export default function FoundationsPage() {
  const progress = useProgress();
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / Foundations</div>
    <span className="kicker reveal">White · Yellow · Green belts</span>
    <h1 className="pagetitle reveal">Foundations</h1>
    <p className="lede reveal">A practical introduction to AI, distilled: how machines actually learn, how to break them on purpose, and
      how to talk about them without magic. Nine units, each pairable with a live lab.</p>
    <div className="toc-pill-row reveal">
      {FOUNDATIONS.map((u, i) => (
        <button className="toc-pill" key={u.id} onClick={() => document.getElementById(`fnd-${i}`)?.scrollIntoView({ behavior: "smooth" })}>
          {i + 1}. {u.title}
        </button>
      ))}
    </div>
    <div className="notice reveal"><b>Offline by design.</b> The foundations material — like the labs — runs entirely in your
      browser. No accounts, no API keys, no telemetry. That is not a limitation; it is the privacy lesson itself.</div>

    {FOUNDATIONS.map((u, i) => {
      const read = progress.mounted && progress.data.foundations.includes(u.id);
      return (
        <div className="section" id={`fnd-${i}`} key={u.id}>
          <span className="kicker reveal">{u.tag} · Unit {i + 1}</span>
          <h2 className="sect reveal">{u.title}</h2>
          <p className="muted reveal" style={{ maxWidth: 640 }}>{u.summary}</p>
          <div className="lesson narrow reveal" style={{ marginTop: 8 }}><div className="prose">{u.body}</div></div>
          {read
            ? <button className="btn small ghost" disabled>✓ unit read</button>
            : <button className="btn small ghost" onClick={() => progress.mark("foundations", u.id, 10, "unit read")}>Mark unit read (+10 XP)</button>}
        </div>
      );
    })}
    <Pager prev={["/labs/", "Practice in the labs"]} next={["/halls/control-plane/", "Hall 1: Control plane"]} />
  </>;
}
