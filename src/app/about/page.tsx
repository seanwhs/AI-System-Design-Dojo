import Link from "next/link";
import { CLAIMS } from "@/data/claims";
import { MODULE_META } from "@/data/meta";

export const metadata = { title: "Claims, provenance and credits" };

export default function About() {
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / About</div>
    <span className="kicker reveal">Provenance</span>
    <h1 className="pagetitle reveal">Claims, provenance and credits</h1>
    <p className="lede reveal">Knowledge is only dangerous when it is unverifiable. Every figure on this site is <strong>illustrative</strong>
      unless the page cites a checked claim. These are the claims that were compared against source text, and when.</p>
    <div className="tblwrap reveal">
      <table className="tbl" style={{ border: 0 }}>
        <thead><tr><th>Hall</th><th>Checked claim</th><th>Source</th><th>Depth</th><th>Checked</th></tr></thead>
        <tbody>
          {CLAIMS.map((cl, i) => (
            <tr key={i}>
              <td style={{ fontWeight: 600, color: "var(--ink)" }}>{MODULE_META[cl.module]?.title ?? cl.module}</td>
              <td>{cl.claim}</td>
              <td><a href={cl.url} target="_blank" rel="noopener noreferrer">source ↗</a></td>
              <td><span className={`chip ${cl.seen === "page" ? "jade" : "amber"}`}>{cl.seen === "page" ? "full page" : "excerpt"}</span></td>
              <td className="mono small">{cl.checked}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div className="section">
      <h2 className="sect reveal">How the merge works</h2>
      <div className="grid g2" style={{ marginTop: 18 }}>
        <div className="card reveal"><h3>From AI Literacy Lab</h3>
          <p>The foundations course (white→green belts): the AI-literacy definition and five verbs, the SEAME strands,
            rules-vs-examples, k-NN, the engine-model-application stack, bias mechanisms, the confusion matrix and accuracy trap,
            privacy and the two unpriced costs. The four lab engines (k-NN, rules, bias, evaluation) run live on the
            <Link href="/labs/"> labs page</Link> — deterministic seeds, no backend.</p></div>
        <div className="card reveal"><h3>From AI System Design Dojo</h3>
          <p>The production curriculum (blue→black belts): all nine long-form chapters with their key terms, patterns, anti-patterns,
            worked examples and interview questions; 16 ADRs; 12 calculators and the KV-cache lab; 5 incident drills with postmortems;
            9 capstones; the 16-row trade-off arena; the claims registry; and the five learning paths.</p></div>
        <div className="card reveal"><h3>What was added in the merge</h3>
          <p>The belt progression with XP (localStorage, no accounts), the unified glossary across both corpora, whole-corpus search (⌘K),
            the foundations curriculum distilled into nine units, hand-drawn mechanism diagrams, and the reading-progress + takeaways
            tracking that ties each hall to your belt — plus a <Link href="/internals/">data-internals wing</Link> of twelve animated
            database lessons wired to the halls that need them.</p></div>
        <div className="card reveal"><h3>Licenses</h3>
          <p>Foundations material adapted from the AI Literacy Lab course (<strong>CC BY-SA 4.0</strong> for docs and media; MIT for code).
            Systems material from the AI System Design Dojo. This merged study site keeps the same spirit: offline-capable, no accounts,
            no telemetry, no API keys. Attribute “AI Design System Dojo, merged edition”.</p></div>
      </div>
    </div>

    <div className="section">
      <h2 className="sect reveal">About the author</h2>
      <div className="author"><span className="monogram" aria-hidden>SW</span>
        <p className="lede" style={{ fontSize: 17 }}>Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified
          Technical Trainer based in Singapore, working at the intersection of agentic AI engineering and cybersecurity operations.</p></div>
      <p>This dojo is built around the move he trains: a pilot shows that a model can do a task; a production system also has to say
        who may do it, what happens when it fails, what it costs and how anyone would know. The themed reference list behind every hall
        lives at <Link href="/references/">references</Link>.</p>
    </div>
    <p className="small muted">Seen something wrong? The claims table above is where to check. The audit script (<code className="mono">node scripts/audit-claims.mjs</code>) re-checks staleness on every build.</p>
  </>;
}
