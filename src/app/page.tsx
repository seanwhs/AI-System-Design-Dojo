"use client";
import Link from "next/link";
import HeroCanvas from "@/components/hero-canvas";
import { BeltCards, HallsGrid, Pager, StatRow } from "@/components/cards";
import { BELTS, useProgress } from "@/lib/progress";

const BEYOND: [string, string, string, string][] = [
  ["🧪", "Live labs", "k-NN playground, bias simulator, threshold explorer, rule chatbot, 12 calculators, KV-cache math", "/labs/"],
  ["🚨", "Incident drills", "Five scored postmortems: retry storms, grounding regressions, contradictions, drift, overload", "/drills/"],
  ["🏗️", "Capstones", "Nine invented briefs with constraints, graded criteria and reference decisions", "/capstones/"],
  ["📜", "Decision records", "Sixteen ADRs with the alternatives that lost and the pains each choice accepted", "/decisions/"],
  ["⚔️", "Trade-off arena", "Sixteen standoffs — RAG vs fine-tuning, shadow vs canary — with the boundary to measure", "/arena/"],
  ["🧩", "Use-case patterns", "28 architecture recipes across knowledge work, healthcare, finance, operations, education, commerce and platform AI", "/patterns/"],
  ["🎞️", "Data internals", "Animated database lessons: B-tree splits, WAL recovery, MVCC, buffer pools — see the data move", "/internals/"],
  ["📖", "Glossary", "Every key term from every hall plus the foundations, in one searchable place", "/glossary/"],
  ["🎯", "Grading hall", "A 22-item problem bank with rationales, plus interview flashcards from every chapter", "/grading/"],
  ["🧾", "Provenance", "The exact claims checked against sources, and when — everything else is labelled illustrative", "/about/"],
];

export default function Home() {
  const progress = useProgress();
  const stats: [string, string][] = [
    ["9", "Halls"], ["5", "Incident drills"], ["16", "Decision records"], ["54", "Named patterns"],
    ["129", "Key concepts"], ["22", "Quiz items"], ["13", "Live calculators"], ["9", "Capstones"], ["12", "Animated internals"],
  ];
  return <>
    <div className="hero">
      <HeroCanvas />
      <div className="wrap">
        <span className="hero-badge"><span className="dot" />Foundations → Production · one continuous path</span>
        <h1>The <span className="grad">AI Design System</span> Dojo</h1>
        <p className="lede">A merged academy that takes you from <em>“what is AI, really?”</em> to
          <em> designing production AI systems that fail safely.</em> Learn how machines learn, then put them to work —
          with the retrieval, evaluation, security and economics discipline that real systems demand.</p>
        <div className="btnrow">
          <Link className="btn primary" href="/foundations/">🥋 Start at white belt</Link>
          <Link className="btn ghost" href="/halls/">Enter the nine halls</Link>
          <Link className="btn ghost" href="/grading/">Grading hall</Link>
        </div>
        <div className="belt-ribbon" aria-hidden="true">
          {BELTS.map((b) => <div key={b.name} className={`seg${progress.mounted && progress.xp >= b.min ? " lit" : ""}`} style={{ background: b.hue, color: b.hue }} title={b.name} />)}
        </div>
        <div className="belt-ladder-labels" aria-hidden="true">
          {BELTS.map((b) => <span key={b.name}>{b.name.split(" ")[0]}</span>)}
        </div>
        <StatRow stats={stats} />
      </div>
    </div>

    <div className="section">
      <span className="kicker reveal">The path</span>
      <h2 className="sect reveal">Six belts, one ladder</h2>
      <p className="lede reveal" style={{ fontSize: 16.5 }}>Progress is earned, not declared: read halls, clear drills, pass quizzes and
        check off takeaways to accumulate XP. Your belt is worn in the header — and the curriculum beneath it is real.</p>
      <BeltCards />
    </div>

    <div className="section">
      <span className="kicker reveal">Production systems</span>
      <h2 className="sect reveal">The nine halls</h2>
      <p className="lede reveal" style={{ fontSize: 16.5 }}>Each hall pairs a tight lesson plan with a long-form chapter: key terms,
        worked examples, named patterns and anti-patterns, interview questions with their traps, and takeaways.</p>
      <HallsGrid />
    </div>

    <div className="section">
      <span className="kicker reveal">Beyond the halls</span>
      <h2 className="sect reveal">Train with your hands</h2>
      <div className="grid g3" style={{ marginTop: 24 }}>
        {BEYOND.map(([ic, t, d, href]) => (
          <div className="card reveal" key={t}><div className="ic" style={{ fontSize: 20 }}>{ic}</div><h3><Link href={href}>{t}</Link></h3><p>{d}</p></div>
        ))}
      </div>
    </div>

    <div className="section">
      <span className="kicker reveal">Two lineages, one dojo</span>
      <h2 className="sect reveal">Where this material comes from</h2>
      <div className="grid g2" style={{ marginTop: 24 }}>
        <div className="card reveal"><h3>AI Literacy Lab</h3>
          <p>A complete teaching kit for computing educators: two books, a workbook, a browser lab and a mastery tracker.
            It supplies this dojo’s <strong>white→green belts</strong> — the SEAME strands, the engine-model-application stack,
            k-NN, bias mechanisms, the confusion matrix and the accuracy trap. Everything runs offline; no accounts, no API keys.</p>
          <div className="chips"><span className="chip">SEAME</span><span className="chip">k-NN</span><span className="chip">bias</span><span className="chip">evaluation</span><span className="chip">CC BY-SA 4.0 docs</span></div></div>
        <div className="card reveal"><h3>AI System Design Dojo</h3>
          <p>A textbook-style site for designing production AI systems that fail safely — a study companion for senior design
            interviews and real design reviews. It supplies the <strong>blue→black belts</strong>: nine chapters, ADRs, calculators,
            incident drills, capstones and the arena. Every figure is illustrative unless a page cites a checked claim.</p>
          <div className="chips"><span className="chip">nine chapters</span><span className="chip">ADRs</span><span className="chip">drills</span><span className="chip">capstones</span><span className="chip">claims registry</span></div></div>
      </div>
    </div>
    <Pager next={["/foundations/", "Begin: Foundations"]} />
  </>;
}
