"use client";
import Link from "next/link";
import HeroCanvas from "@/components/hero-canvas";
import { BeltCards, HallsGrid, Pager, StatRow } from "@/components/cards";
import { BELTS, useProgress } from "@/lib/progress";

const BEYOND: [string, string, string, string][] = [
  ["🧪", "Live labs", "k-NN playground, bias simulator, threshold explorer, rule chatbot, 12 calculators, KV-cache math", "/labs/"],
  ["🚨", "Incident drills", "Five scored postmortems: retry storms, grounding regressions, contradictions, drift, overload", "/drills/"],
  ["🏗️", "Capstones", "Nine invented briefs with constraints, graded criteria and reference decisions", "/capstones/"],
  ["⚔️", "Trade-off arena", "Sixteen standoffs — RAG vs fine-tuning, shadow vs canary — with the boundary to measure", "/arena/"],
  ["🧩", "Use-case patterns", "49 searchable architecture recipes across 25+ domains, from healthcare and finance to public services, industry, developer platforms and enterprise operations", "/patterns/"],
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
    <div className="hero hero-revamp">
      <HeroCanvas />
      <div className="wrap">
        <div className="hero-layout">
          <div className="hero-copy">
            <span className="hero-badge"><span className="dot" />Foundations → production · one continuous learning path</span>
            <p className="hero-eyebrow">Understand the intelligence. Engineer the system.</p>
            <h1>Understand AI. <span className="grad">Engineer systems</span> people can trust.</h1>
            <p className="lede">Go from “what is AI, really?” to designing production systems that fail safely. Learn how machines learn, then put them to work with the retrieval, evaluation, security, governance, reliability and economic discipline real-world systems demand.</p>
            <div className="btnrow hero-actions">
              <Link className="btn primary" href="/foundations/">🥋 Start learning</Link>
              <Link className="btn ghost" href="/halls/">Explore the nine halls</Link>
            </div>
            <div className="hero-proof"><span>● No account required</span><span>● Hands-on labs</span><span>● Learn at your pace</span></div>
          </div>
          <aside className="hero-map" aria-label="Learning journey from foundations to production">
            <div className="hero-map-head"><span>THE LEARNING JOURNEY</span><span className="hero-map-status">01 — 06</span></div>
            <div className="journey-step"><span className="journey-node">01</span><div><b>Understand AI</b><small>Data · models · learning · limits</small></div><span className="journey-tag">FOUNDATIONS</span></div>
            <div className="journey-step"><span className="journey-node">02</span><div><b>Build useful systems</b><small>Prompts · retrieval · context · tools</small></div><span className="journey-tag">DESIGN</span></div>
            <div className="journey-step"><span className="journey-node">03</span><div><b>Prove behavior</b><small>Evaluation · testing · quality gates</small></div><span className="journey-tag">EVIDENCE</span></div>
            <div className="journey-step"><span className="journey-node">04</span><div><b>Contain risk</b><small>Identity · security · human control</small></div><span className="journey-tag">SAFETY</span></div>
            <div className="journey-step"><span className="journey-node">05</span><div><b>Operate at scale</b><small>Latency · cost · resilience · observability</small></div><span className="journey-tag">OPERATIONS</span></div>
            <div className="journey-step"><span className="journey-node journey-final">06</span><div><b>Make the trade-offs</b><small>ADRs · incident drills · capstones</small></div><span className="journey-tag">MASTERY</span></div>
            <div className="hero-map-foot"><span>LEARN → BUILD → EVALUATE → OPERATE</span><span>✳</span></div>
          </aside>
        </div>
        <div className="belt-ribbon" aria-hidden="true">
          {BELTS.map((b) => <div key={b.name} className={`seg${progress.mounted && progress.xp >= b.min ? " lit" : ""}`} style={{ background: b.hue, color: b.hue }} title={b.name} />)}
        </div>
        <div className="belt-ladder-labels" aria-hidden="true">{BELTS.map((b) => <span key={b.name}>{b.name.split(" ")[0]}</span>)}</div>
        <StatRow stats={stats} />
      </div>
    </div>
    <div className="section hero-value-section">
      <span className="kicker reveal">A complete engineering journey</span>
      <h2 className="sect reveal">Not just how to make AI work. How to make it dependable.</h2>
      <p className="lede reveal" style={{fontSize:16.5}}>Move from concepts to consequential engineering. Compare rules, classical machine learning, foundation models and agents; choose the smallest system that solves the job; then validate it against real users, hostile inputs, changing data, provider outages and operating costs. The goal is not maximum autonomy. It is useful capability with measurable boundaries, accountable decisions and a safe path when things go wrong.</p>
      <div className="grid g4 hero-value-grid">
        <div className="card reveal"><div className="ic">🧠</div><h3>Understand</h3><p>Build intuition for data, rules, machine learning, neural networks, language models, uncertainty and bias.</p></div>
        <div className="card reveal"><div className="ic">🧱</div><h3>Architect</h3><p>Design retrieval, context pipelines, tool use, workflows, agents, data contracts and human-in-the-loop systems.</p></div>
        <div className="card reveal"><div className="ic">🧪</div><h3>Prove</h3><p>Turn requirements into eval sets, adversarial tests, quality thresholds, rollout gates and measurable outcomes.</p></div>
        <div className="card reveal"><div className="ic">🛡️</div><h3>Operate</h3><p>Engineer least privilege, graceful degradation, observability, incident response, cost controls and safe change.</p></div>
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

    <div className="section mission-section">
      <span className="kicker reveal">Choose a mission</span>
      <h2 className="sect reveal">Learn through the system you want to build</h2>
      <p className="lede reveal" style={{fontSize:16.5}}>Start from a concrete engineering problem. Each route connects the relevant concepts, architecture patterns, hands-on exercises and production failure modes—so learning feels like solving a real design brief.</p>
      <div className="grid g4" style={{marginTop:24}}>
        <div className="card reveal"><div className="ic">📚</div><h3><Link href="/patterns/">Ground an enterprise assistant</Link></h3><p>Identity-aware retrieval, hybrid search, reranking, citations, freshness, deletion and prompt-injection containment.</p><div className="chips"><span className="chip">RAG</span><span className="chip">ACLs</span><span className="chip">Evaluation</span></div></div>
        <div className="card reveal"><div className="ic">🧰</div><h3><Link href="/patterns/">Automate a business workflow</Link></h3><p>Choose between rules, workflow orchestration and agents; define tool contracts, approvals, idempotency and recovery.</p><div className="chips"><span className="chip">Tools</span><span className="chip">Human control</span><span className="chip">Retries</span></div></div>
        <div className="card reveal"><div className="ic">🛡️</div><h3><Link href="/drills/">Harden a system before launch</Link></h3><p>Threat-model untrusted content, test authorization boundaries, rehearse provider outages and prove safe degradation.</p><div className="chips"><span className="chip">Threat model</span><span className="chip">Resilience</span><span className="chip">Red team</span></div></div>
        <div className="card reveal"><div className="ic">📈</div><h3><Link href="/capstones/">Make it production-ready</Link></h3><p>Define eval gates, SLOs, rollout strategy, incident ownership and cost per successful task.</p><div className="chips"><span className="chip">AgentOps</span><span className="chip">SLOs</span><span className="chip">Unit economics</span></div></div>
      </div>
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
      <span className="kicker reveal">A unified learning environment</span>
      <h2 className="sect reveal">One connected path from first principles to production</h2>
      <p className="lede reveal" style={{ fontSize: 16.5 }}>The curriculum is designed as one continuous experience: understand the mechanisms, experiment with working models, make architecture choices, and learn to operate systems responsibly.</p>
      <div className="grid g3" style={{ marginTop: 24 }}>
        <div className="card reveal"><h3>Learn the foundations</h3>
          <p>Build practical intuition for data, rules, machine learning, model behavior, bias, uncertainty, evaluation and responsible use.</p>
          <div className="chips"><span className="chip">First principles</span><span className="chip">Hands-on labs</span><span className="chip">Critical thinking</span></div></div>
        <div className="card reveal"><h3>Design real systems</h3>
          <p>Explore architecture patterns, retrieval, agents, inference, security, observability, reliability and the economics of production AI.</p>
          <div className="chips"><span className="chip">Architecture</span><span className="chip">Decision records</span><span className="chip">Trade-offs</span></div></div>
        <div className="card reveal"><h3>Prove and improve</h3>
          <p>Practice with incident drills, capstones, evaluation exercises and operational scenarios that make failure modes visible before launch.</p>
          <div className="chips"><span className="chip">Evaluation</span><span className="chip">Resilience</span><span className="chip">Governance</span></div></div>
      </div>
    </div>
    <Pager next={["/foundations/", "Begin: Foundations"]} />
  </>;
}
