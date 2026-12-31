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

    <div className="section">
      <span className="kicker reveal">Where this meets the halls</span>
      <h2 className="sect reveal">Why a design dojo teaches databases</h2>
      <div className="grid g3" style={{ marginTop: 18 }}>
        {([["🪢", "Idempotency & retries", "WAL commit ordering and the write-ahead contract are the same discipline as operation keys: log the intent before the effect.", "/halls/idempotency/"],
          ["🔥", "Inference & serving", "Buffer-pool eviction and cache working-set math are the KV-cache problem wearing different clothes.", "/halls/inference/"],
          ["🧭", "Retrieval & memory", "Index-only scans and visibility maps are what a vector index must also solve: consistency between index and store.", "/halls/retrieval/"]] as [string, string, string, string][]).map(([ic, t, d, href]) => (
          <div className="card reveal" key={t}><div className="ic" style={{ fontSize: 20 }}>{ic}</div><h3><Link href={href}>{t}</Link></h3><p>{d}</p></div>
        ))}
      </div>
    </div>
    <Pager prev={["/halls/", "Nine halls"]} next={["/grading/", "The grading hall"]} />
  </>;
}
