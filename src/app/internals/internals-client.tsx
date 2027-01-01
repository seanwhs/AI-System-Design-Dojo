"use client";
import Link from "next/link";
import { CATALOG, COURSE_META, TRACK_META } from "@/internals/catalog";
import { useProgress } from "@/lib/progress";
import { Pager } from "@/components/cards";

const ENGINE_MATRIX_ROWS: [string, string, string, string][] = [
  ["Default isolation", "Read Committed", "Repeatable Read", "Serializable"],
  ["Index used by default", "B-tree (+GiST/BRIN)", "InnoDB B+tree", "B-tree (rowid)"],
  ["Row format", "Heap + TOAST", "Clustered PK, DYNAMIC", "Byte-packed records"],
  ["Buffer management", "Shared buffers + clock sweep", "Midpoint LRU + doublewrite", "Per-connection page cache"],
  ["Recovery", "WAL + full page images", "Redo/undo tablespaces", "Rollback journal / WAL"],
  ["Stats for the planner", "ANALYZE (MCV + histograms)", "ANALYZE (dict. pages)", "sqlite_stat1"],
];

export default function InternalsIndexClient() {
  const progress = useProgress();
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / Data internals</div>
    <span className="kicker reveal">Animated wing · see the data move</span>
    <h1 className="pagetitle reveal">Database internals, animated</h1>
    <p className="lede reveal">Twelve deterministic, step-driven lessons on what a database engine actually does — B-tree page
      splits, hash-join spills, deadlock cycles, WAL crash recovery, MVCC visibility. Every frame is pure data, every step is
      scrubbable, and every lesson names where the AI systems in the nine halls lean on the same machinery.</p>
    <div className="metachips">
      <span className="chip iris">{CATALOG.length} animated lessons</span>
      <span className="chip">3 tracks</span>
      <span className="chip jade">{progress.mounted ? progress.data.internals.completed.length : 0} completed</span>
      <span className="chip amber">{progress.mounted ? progress.data.internals.bookmarked.length : 0} bookmarked</span>
    </div>
    {progress.mounted && progress.data.internals.completed.length > 0 ? (
      <div className="notice reveal"><b>Your record.</b> Completed: {progress.data.internals.completed.map((id) => CATALOG.find((l) => l.id === id)?.title ?? id).join(" · ")}. Checkpoints award +15 XP each.</div>
    ) : null}

    <section className="section reveal" aria-labelledby="internals-role">
      <span className="kicker">How this fits the academy</span>
      <h2 className="sect" id="internals-role">The engineering underneath every AI feature</h2>
      <p className="lede" style={{ fontSize: 17, maxWidth: 820 }}>Data internals is not a separate database course. It is the systems layer that explains why retrieval gets stale, why agents see inconsistent state, why inference slows under memory pressure, and why a workflow can acknowledge a write before it is truly durable. Use these lessons when an architecture decision depends on what the storage and query engine actually guarantees.</p>
      <div className="grid g3" style={{ marginTop: 18 }}>
        <article className="card"><div className="ic">01 · Learn</div><h3>Build the mental model</h3><p>Start with row layout, indexes, pages, snapshots and logs. Learn what the database stores and what it must do to answer a query safely.</p><Link href="/foundations/">Review AI foundations →</Link></article>
        <article className="card"><div className="ic">02 · Connect</div><h3>Trace it into an AI system</h3><p>Follow the same ideas into vector retrieval, feature stores, conversation memory, inference caches and durable agent state.</p><Link href="/halls/retrieval/">Explore retrieval & memory →</Link></article>
        <article className="card"><div className="ic">03 · Apply</div><h3>Make and test a decision</h3><p>Turn the mechanism into a design choice: index strategy, isolation level, cache policy, retry boundary or recovery objective.</p><Link href="/decisions/">Explore decision records →</Link></article>
      </div>
      <div className="notice" style={{ marginTop: 16 }}><b>Suggested route:</b> read one lesson → open its related hall → test the relevant assumption in a lab → record the trade-off → rehearse the failure mode in a drill. You do not need to complete this section before using the rest of the academy.</div>
    </section>

    <section className="section reveal" aria-labelledby="internals-crosswalk">
      <span className="kicker">Follow the connection</span>
      <h2 className="sect" id="internals-crosswalk">From database mechanism to AI design decision</h2>
      <p className="muted" style={{ maxWidth: 760 }}>These are practical bridges, not analogies for their own sake. Each connection points to the part of the academy where you can apply the concept.</p>
      <div className="tblwrap">
        <table className="tbl"><thead><tr><th>Internals concept</th><th>What it changes in AI systems</th><th>Continue learning</th></tr></thead>
          <tbody>
            <tr><td><b>Pages, row layout & B-trees</b></td><td>Index size, write amplification, lookup cost and the freshness/consistency contract between source records and retrieval indexes.</td><td><Link href="/halls/retrieval/">Retrieval & memory</Link> · <Link href="/patterns/">RAG patterns</Link></td></tr>
            <tr><td><b>Planner statistics & join spills</b></td><td>Tail latency, resource contention and why a seemingly simple metadata filter can dominate a retrieval or analytics request.</td><td><Link href="/halls/inference/">Inference & serving</Link> · <Link href="/labs/">Performance labs</Link></td></tr>
            <tr><td><b>MVCC, isolation & locks</b></td><td>Whether an agent sees a coherent state, whether concurrent actions oversell inventory, and how to prevent duplicate workflow effects.</td><td><Link href="/halls/idempotency/">Idempotency & retries</Link> · <Link href="/drills/">Failure drills</Link></td></tr>
            <tr><td><b>WAL, checkpoints & recovery</b></td><td>When a tool call is durable, how to resume an interrupted agent run, and what an honest success acknowledgement means.</td><td><Link href="/halls/control-plane/">Control plane</Link> · <Link href="/decisions/">Decision records</Link></td></tr>
            <tr><td><b>Buffer pools & cache behavior</b></td><td>Working-set pressure, cache eviction, memory budgets and interference between concurrent model-serving workloads.</td><td><Link href="/halls/inference/">Inference & serving</Link> · <Link href="/labs/kv-cache/">KV-cache lab</Link></td></tr>
            <tr><td><b>Transactions & constraints</b></td><td>Safe financial reconciliation, order placement, claims processing and human-approved agent actions.</td><td><Link href="/patterns/">Workflow patterns</Link> · <Link href="/capstones/">End-to-end capstones</Link></td></tr>
          </tbody>
        </table>
      </div>
    </section>

    {TRACK_META.map((track) => {
      const courses = COURSE_META.filter((c) => c.trackId === track.id);
      const lessons = CATALOG.filter((l) => l.trackId === track.id);
      return (
        <div className="internals-track reveal" key={track.id}>
          <div className="internals-track-hd">
            <h2 className="sect" style={{ fontSize: 24 }}>{track.title}</h2>
            <p className="muted small" style={{ margin: "4px 0 0" }}>{track.summary}</p>
          </div>
          {courses.map((course) => {
            const courseLessons = lessons.filter((l) => l.courseId === course.id);
            if (!courseLessons.length) return null;
            return (
              <div key={course.id}>
                <div style={{ padding: "12px 20px 4px", fontWeight: 700, fontFamily: "var(--serif)", fontSize: 16 }}>{course.title}</div>
                {courseLessons.map((l) => {
                  const done = progress.mounted && progress.data.internals.completed.includes(l.id);
                  const marked = progress.mounted && progress.data.internals.bookmarked.includes(l.id);
                  return (
                    <Link className="internals-lesson-row" href={`/internals/${l.id}/`} key={l.id} style={{ textDecoration: "none" }}>
                      <span style={{ fontFamily: "var(--serif)", fontWeight: 600, color: "var(--ink)", flex: 1 }}>{l.title}</span>
                      <span className="chip">{l.minutes} min</span>
                      <span className="chip">{l.difficulty}</span>
                      {l.stub ? <span className="chip amber">compact</span> : null}
                      {marked ? <span className="chip iris">🔖</span> : null}
                      {done ? <span className="chip jade">✓ done</span> : null}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      );
    })}

    <div className="section">
      <span className="kicker reveal">Divergence map</span>
      <h2 className="sect reveal">Same idea, three engines, three surprises</h2>
      <p className="lede reveal" style={{ fontSize: 16 }}>The lessons carry per-step engine notes (the lens in the player). This is the
        short version — defaults are not portable, so check the engine you actually run.</p>
      <div className="tblwrap reveal">
        <table className="tbl" style={{ border: 0 }}>
          <thead><tr><th>Topic</th><th>PostgreSQL 17</th><th>MySQL 8.4 InnoDB</th><th>SQLite</th></tr></thead>
          <tbody>
            {ENGINE_MATRIX_ROWS.map(([topic, pg, my, sq]) => (
              <tr key={topic}><td style={{ fontWeight: 600, color: "var(--ink)" }}>{topic}</td><td>{pg}</td><td>{my}</td><td>{sq}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <section className="section reveal" aria-labelledby="internals-next">
      <span className="kicker">Put the mechanism to work</span>
      <h2 className="sect" id="internals-next">Continue into the rest of the learning journey</h2>
      <p className="lede" style={{ fontSize: 16 }}>Choose the next destination based on the engineering question you are trying to answer.</p>
      <div className="grid g3" style={{ marginTop: 18 }}>
        {([[
          "🧭", "Retrieval & memory", "Understand chunk stores, vector indexes, metadata filters, freshness and permission-aware retrieval.", "/halls/retrieval/", "Architecture hall"
        ], [
          "⚡", "Inference & serving", "Connect working sets, memory pressure, batching, caching and latency budgets to serving design.", "/halls/inference/", "Architecture hall"
        ], [
          "🔁", "Idempotency & retries", "Apply transaction boundaries, durable state and safe retries to tools and multi-step workflows.", "/halls/idempotency/", "Architecture hall"
        ], [
          "🧪", "Hands-on labs", "Experiment with cache sizing, token costs and system behavior using interactive calculators.", "/labs/", "Experiment"
        ], [
          "🧯", "Failure drills", "Practice diagnosing stale reads, contention, retries, queue pressure and partial failure.", "/drills/", "Practice"
        ], [
          "🏗️", "Capstone designs", "Bring data, models, workflows, evaluation, security and operations together in a complete design.", "/capstones/", "Integrate"
        ]] as [string, string, string, string, string][]).map(([ic, title, desc, href, type]) => (
          <article className="card reveal" key={title}><div className="ic" style={{ fontSize: 20 }}>{ic}</div><span className="kicker">{type}</span><h3><Link href={href}>{title}</Link></h3><p>{desc}</p><Link href={href}>Continue →</Link></article>
        ))}
      </div>
      <p className="muted small" style={{ marginTop: 16 }}>Need a term explained? Open the <Link href="/glossary/">glossary</Link>. Want to compare an architectural choice? Visit the <Link href="/arena/">trade-off arena</Link> or browse <Link href="/patterns/">use-case patterns</Link>.</p>
    </section>
    <Pager prev={["/halls/", "Nine halls"]} next={["/grading/", "The grading hall"]} />
  </>;
}
