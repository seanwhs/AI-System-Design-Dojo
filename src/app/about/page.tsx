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
      <h2 className="sect reveal">How this learning environment works</h2>
      <div className="grid g2" style={{ marginTop: 18 }}>
        <div className="card reveal"><h3>A progressive curriculum</h3>
          <p>Start with the mechanics of AI: data, rules, models, learning, uncertainty, bias and evaluation. Progress into production architecture through nine halls covering retrieval, agents, control planes, inference, security, economics and observability.</p></div>
        <div className="card reveal"><h3>Practice, not just reading</h3>
          <p>Interactive labs, calculators, animated data-internals lessons, incident drills, architecture patterns, decision records, capstones and quizzes turn concepts into repeatable engineering skills.</p></div>
        <div className="card reveal"><h3>Designed for independent study</h3>
          <p>The site works without an account, backend service or API key. Learning progress is stored locally in your browser. Search, theme preferences and progress tracking are designed to keep the experience self-contained.</p></div>
        <div className="card reveal"><h3>Evidence and licensing</h3>
          <p>Claims are labelled as illustrative unless supported by checked sources. External references are provided for further reading. Third-party materials and dependencies remain subject to their respective licenses and notices.</p></div>
      </div>
    </div>

    <div className="section">
      <h2 className="sect reveal">About the author</h2>
      <div className="author"><span className="monogram" aria-hidden>SW</span>
        <p className="lede" style={{ fontSize: 17 }}>Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified
          Technical Trainer based in Singapore, working at the intersection of agentic AI engineering and cybersecurity operations.</p></div>
      <p>This learning environment is built around a practical principle: a pilot shows that a model can do a task; a production system also has to say
        who may do it, what happens when it fails, what it costs and how anyone would know. The themed reference list behind every hall
        lives at <Link href="/references/">references</Link>.</p>
    </div>
    <p className="small muted">Seen something wrong? The claims table above is where to check. The audit script (<code className="mono">node scripts/audit-claims.mjs</code>) re-checks staleness on every build.</p>
  </>;
}
