"use client";
import Link from "next/link";
import { Fragment, useState } from "react";
import type { Chapter } from "@/data/chapter";
import type { Grid } from "@/components/grids";
import { MODULE_META, moduleOrder } from "@/data/meta";
import { Figures, type FigureSpec } from "@/components/diagram";
import { FlowPanel } from "@/components/flow";
import { useProgress } from "@/lib/progress";

export interface HallViewProps {
  id: string;
  book: Chapter;
  baseDiagrams: string[];
  baseSections: [string, string[]][];
  depth: [string, string[]][];
  grids: Grid[];
  prompt?: string;
  extraDiagrams: string[];
  figures: FigureSpec[];
  adrs: { id: string; slug: string; title: string }[];
  python?: { title: string; code: string };
  code?: { title: string; code: string };
  promptTitle?: string;
  reading: [string, string][];
  special: "hybrid" | "retry" | "";
  claimCount: number;
}

function GridTable({ g }: { g: Grid }) {
  return (
    <div className="figpanel reveal">
      <div className="fighd"><b>{g.title}</b></div>
      <div className="tblwrap" style={{ margin: 0 }}>
        <table className="tbl" style={{ border: 0 }}>
          <thead><tr>{g.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{g.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

function SectionLists({ heading, items }: { heading: string; items: string[] }) {
  return <>
    <h3 className="reveal">{heading}</h3>
    <ul className="reveal">{items.map((i) => <li key={i}>{i}</li>)}</ul>
  </>;
}

function ConceptCard({ c }: { c: Chapter["concepts"][number] }) {
  return (
    <div className="concept">
      <div className="term">{c.term}</div>
      {c.also ? <div className="also">also: {c.also}</div> : null}
      <p className="plain">{c.plain}</p>
      <details><summary>the detail</summary><p>{c.detail}</p></details>
    </div>
  );
}

function PatCard({ p, cls, sig }: { p: { name: string; problem: string; move: string; watch: string }; cls: "plus" | "minus"; sig: string }) {
  return (
    <div className={`pat ${cls}`}>
      <div className="name">{p.name}<span className="sig">{sig}</span></div>
      <dl><dt>problem</dt><dd>{p.problem}</dd><dt>the move</dt><dd>{p.move}</dd></dl>
      <div className="watch">{p.watch}</div>
    </div>
  );
}

function Qa({ q }: { q: NonNullable<Chapter["interview"]>[number] }) {
  return (
    <details className="qa">
      <summary><span className="q">{q.q}</span><span className={`lvl ${q.level}`}>{q.level}</span><span className="caret">▸</span></summary>
      <div className="body">
        <p className="a">{q.a}</p>
        {q.trap ? <div className="trap">{q.trap}</div> : null}
      </div>
    </details>
  );
}

function FiguresGallery({ items }: { items: FigureSpec[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="figpanel reveal">
      <div className="fighd"><b>Figure gallery — {items.length} themed diagrams</b>
        <button className="btn small ghost" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{open ? "Hide" : "Show"}</button></div>
      {open ? <div style={{ padding: "0 16px 16px" }}><Figures items={items} /></div> : null}
    </div>
  );
}

function BookBlock({ id, b }: { id: string; b: Chapter }) {
  const progress = useProgress();
  const asideBox = (a: NonNullable<Chapter["sections"][number]["aside"]>) => (
    <div className={`callout ${a.kind === "key" ? "key" : a.kind === "warn" ? "warn" : a.kind === "example" ? "example" : "tip"}`}>
      <div className="t">{a.title}</div>{a.body}
    </div>
  );
  return <>
    <div className="book book-head">
      <span className="kicker reveal">{b.kicker}</span>
      <h2 className="sect reveal">{b.title}</h2>
      <p className="lede reveal" style={{ fontSize: 16 }}>{b.summary}</p>
      <div className="metachips reveal">
        <span className="chip">{b.difficulty}</span><span className="chip iris">{b.minutes} min read</span>
        <span className="chip jade">{b.concepts.length} key terms</span><span className="chip amber">{(b.interview ?? []).length} interview questions</span>
      </div>
    </div>
    <div className="book">
      <div className="prose narrow" style={{ marginTop: 18 }}>
        {b.intro.map((p, i) => <p key={i} className={i === 0 ? "dropcap" : ""}>{p}</p>)}
      </div>

      <h3 className="reveal" style={{ marginTop: 30 }}>Key terms</h3>
      <div className="concept-grid">{b.concepts.map((c) => <ConceptCard key={c.term} c={c} />)}</div>

      {b.sections.map((s) => (
        <section key={s.h}>
          <h3>{s.h}</h3>
          <div className="prose">
            {s.paras.map((p, i) => <p key={i}>{p}</p>)}
            {s.points ? <div className="pts">{s.points.map(([k, v]) => <div className="pt" key={k}><b>{k}</b><span>{v}</span></div>)}</div> : null}
            {s.aside ? asideBox(s.aside) : null}
          </div>
        </section>
      ))}

      {b.example ? (
        <div className="example-block reveal">
          <div className="hd"><b>Worked example — {b.example.title}</b></div>
          <div className="bd">
            <p className="setup">{b.example.setup}</p>
            <div className="steps">{b.example.steps.map((s, i) => <div className="step" key={i}><p>{s}</p></div>)}</div>
          </div>
          <div className="outcome"><strong>Outcome.</strong> {b.example.outcome}</div>
        </div>
      ) : null}

      {(b.patterns ?? []).length ? <>
        <h3 className="reveal" style={{ marginTop: 30 }}>Patterns to reach for</h3>
        <div className="pat-grid">{(b.patterns ?? []).map((p) => <PatCard key={p.name} p={p} cls="plus" sig="pattern" />)}</div>
      </> : null}
      {(b.antipatterns ?? []).length ? <>
        <h3 className="reveal" style={{ marginTop: 30 }}>Anti-patterns to refuse</h3>
        <div className="pat-grid">{(b.antipatterns ?? []).map((p) => <PatCard key={p.name} p={p} cls="minus" sig="anti-pattern" />)}</div>
      </> : null}

      {(b.interview ?? []).length ? <>
        <h3 className="reveal" style={{ marginTop: 30 }}>Interview questions — and their traps</h3>
        <div className="interview">{(b.interview ?? []).map((q) => <Qa key={q.q} q={q} />)}</div>
      </> : null}

      <h3 className="reveal" style={{ marginTop: 30 }}>Takeaways</h3>
      <div className="takeaways">
        {b.takeaways.map((t, i) => {
          const key = `${id}:${i}`;
          const done = progress.mounted && progress.data.takeaways.includes(key);
          const toggle = () => { if (!done) progress.mark("takeaways", key, 2, "takeaway"); };
          return (
            <div className={`tk${done ? " done" : ""}`} key={key} role="checkbox" aria-checked={done} tabIndex={0}
              onClick={toggle}
              onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); } }}>
              <span className="box">✓</span><span className="txt">{t}</span>
            </div>
          );
        })}
      </div>

      <div className="btnrow" style={{ marginTop: 26 }}>
        {progress.mounted && progress.data.read.includes(id)
          ? <button className="btn primary" disabled>✓ Hall marked read</button>
          : <button className="btn primary" onClick={() => progress.mark("read", id, 25, "hall read")}>Mark hall as read (+25 XP)</button>}
      </div>

      {(() => {
        const i = moduleOrder.indexOf(id as (typeof moduleOrder)[number]);
        const prev = i > 0 ? moduleOrder[i - 1] : null;
        const next = i < moduleOrder.length - 1 ? moduleOrder[i + 1] : null;
        return (
          <div className="pager">
            {prev && MODULE_META[prev]
              ? <Link href={`/halls/${prev}/`} className="prev"><span className="dir">◀ previous</span><span className="pt">{MODULE_META[prev]!.title}</span></Link>
              : <span style={{ flex: 1 }} />}
            {next && MODULE_META[next]
              ? <Link href={`/halls/${next}/`} className="next"><span className="dir">next ▶</span><span className="pt">{MODULE_META[next]!.title}</span></Link>
              : <span style={{ flex: 1 }} />}
          </div>
        );
      })()}
    </div>
  </>;
}

function svgHybrid() {
  return (
    <svg viewBox="0 0 640 250" role="img" aria-label="Hybrid retrieval pipeline" style={{ maxWidth: 640, margin: "10px auto" }}>
      <defs><marker id="hb" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--muted)" /></marker></defs>
      <g fontFamily="var(--sans)" fontSize="12.5" fill="var(--ink2)">
        <rect x="14" y="100" width="96" height="44" rx="10" fill="var(--iris-soft)" stroke="var(--iris)" /><text x="62" y="126" textAnchor="middle" fill="var(--iris)" fontWeight="700">Query</text>
        <rect x="160" y="30" width="150" height="56" rx="10" fill="var(--surface2)" stroke="var(--line2)" /><text x="235" y="54" textAnchor="middle" fontWeight="700" fill="var(--ink)">Lexical · BM25</text><text x="235" y="72" textAnchor="middle">sees exact tokens</text>
        <rect x="160" y="160" width="150" height="56" rx="10" fill="var(--surface2)" stroke="var(--line2)" /><text x="235" y="184" textAnchor="middle" fontWeight="700" fill="var(--ink)">Dense · embeddings</text><text x="235" y="202" textAnchor="middle">sees paraphrase</text>
        <rect x="370" y="96" width="120" height="52" rx="10" fill="var(--jade-soft)" stroke="var(--jade)" /><text x="430" y="118" textAnchor="middle" fontWeight="700" fill="var(--jade)">RRF fusion</text><text x="430" y="134" textAnchor="middle">1/(k + rank)</text>
        <rect x="530" y="96" width="96" height="52" rx="10" fill="var(--amber-soft)" stroke="var(--amber)" /><text x="578" y="118" textAnchor="middle" fontWeight="700" fill="var(--amber)">Gate</text><text x="578" y="134" textAnchor="middle">recall@k slices</text>
        <g stroke="var(--muted)" strokeWidth="1.6" fill="none">
          <line x1="110" y1="116" x2="155" y2="66" markerEnd="url(#hb)" /><line x1="110" y1="128" x2="155" y2="180" markerEnd="url(#hb)" />
          <line x1="310" y1="66" x2="366" y2="112" markerEnd="url(#hb)" /><line x1="310" y1="180" x2="366" y2="134" markerEnd="url(#hb)" />
          <line x1="490" y1="122" x2="526" y2="122" markerEnd="url(#hb)" />
        </g>
        <text x="320" y="238" textAnchor="middle" fontSize="11" fill="var(--muted)">two lenses vote · the slice gate decides · scope inside the query, before fusion</text>
      </g>
    </svg>
  );
}

function svgRetry() {
  return (
    <svg viewBox="0 0 640 210" role="img" aria-label="Destructive retry timeline" style={{ maxWidth: 640, margin: "10px auto" }}>
      <g fontFamily="var(--sans)" fontSize="12" fill="var(--ink2)">
        <line x1="60" y1="60" x2="600" y2="60" stroke="var(--line2)" strokeWidth="2" />
        <circle cx="90" cy="60" r="7" fill="var(--blue)" /><circle cx="240" cy="60" r="7" fill="var(--coral)" /><circle cx="390" cy="60" r="7" fill="var(--coral)" /><circle cx="540" cy="60" r="7" fill="var(--jade)" />
        <text x="90" y="40" textAnchor="middle" fontWeight="700" fill="var(--ink)">call</text>
        <text x="240" y="40" textAnchor="middle" fontWeight="700" fill="var(--coral)">timeout → retry</text>
        <text x="390" y="40" textAnchor="middle" fontWeight="700" fill="var(--coral)">timeout → retry</text>
        <text x="540" y="40" textAnchor="middle" fontWeight="700" fill="var(--jade)">keyed retry</text>
        <text x="90" y="92" textAnchor="middle">wipe starts</text>
        <text x="240" y="92" textAnchor="middle">wipe restarts</text>
        <text x="390" y="92" textAnchor="middle">wipe restarts</text>
        <text x="540" y="92" textAnchor="middle">resumes once</text>
        <rect x="40" y="130" width="250" height="54" rx="10" fill="var(--coral-soft)" stroke="var(--coral)" />
        <text x="165" y="152" textAnchor="middle" fontWeight="700" fill="var(--coral)">without an operation key</text><text x="165" y="170" textAnchor="middle">every retry repeats the effect</text>
        <rect x="350" y="130" width="250" height="54" rx="10" fill="var(--jade-soft)" stroke="var(--jade)" />
        <text x="475" y="152" textAnchor="middle" fontWeight="700" fill="var(--jade)">with a persisted operation key</text><text x="475" y="170" textAnchor="middle">unknown outcome → verify, never blind repeat</text>
      </g>
    </svg>
  );
}

export default function HallView(p: HallViewProps) {
  const meta = MODULE_META[p.id];
  if (!meta) return null;
  const lessonSpliced = [...p.baseSections.slice(0, 2), ...p.depth, ...p.baseSections.slice(3)];
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / <Link href="/halls/">Nine halls</Link> / {meta.title}</div>
    <span className="kicker reveal">Hall {moduleOrder.indexOf(p.id as (typeof moduleOrder)[number]) + 1} of 9</span>
    <h1 className="pagetitle reveal">{meta.icon} {meta.title}</h1>
    <p className="lede reveal">{meta.subtitle}.</p>

    <div className="section lesson">
      <h2 className="sect reveal" style={{ fontSize: 24 }}>Lesson plan</h2>
      {p.baseDiagrams.map((d, i) => <FlowPanel key={i} title={`Mechanism — flow ${i + 1}`} src={d} />)}
      {p.extraDiagrams.map((d, i) => <FlowPanel key={`x${i}`} title="Mechanism — deep dive" src={d} />)}
      {p.special === "hybrid" ? <div className="figpanel reveal"><div className="fighd"><b>Mechanism — annotated</b></div><div className="figbd">{svgHybrid()}</div></div> : null}
      {p.special === "retry" ? <div className="figpanel reveal"><div className="fighd"><b>Mechanism — annotated</b></div><div className="figbd">{svgRetry()}</div></div> : null}
      {lessonSpliced.map(([h, items]) => <SectionLists key={h} heading={h} items={items} />)}
      {p.grids.map((g) => <GridTable key={g.title} g={g} />)}
      {p.figures.length ? <FiguresGallery items={p.figures} /> : null}
      {p.prompt ? (
        <div className="figpanel reveal">
          <div className="fighd"><b>{p.promptTitle || "Answer prompt"} — the contract the model signs</b></div>
          <pre className="code" tabIndex={0} style={{ margin: 0, border: 0, borderRadius: 0 }}>{p.prompt}</pre>
        </div>
      ) : null}
      {p.python && p.python.code ? (
        <div className="figpanel reveal">
          <div className="fighd"><b>{p.python.title}</b></div>
          <pre className="code" tabIndex={0} style={{ margin: 0, border: 0, borderRadius: 0 }}>{p.python.code}</pre>
        </div>
      ) : null}
      {p.code && p.code.code ? (
        <div className="figpanel reveal">
          <div className="fighd"><b>{p.code.title} — the engine behind this hall (also unit-tested)</b></div>
          <pre className="code" tabIndex={0} style={{ margin: 0, border: 0, borderRadius: 0 }}>{p.code.code}</pre>
        </div>
      ) : null}
      {p.reading.length ? (
        <div className="figpanel reveal">
          <div className="fighd"><b>Reading</b></div>
          <div className="figbd" style={{ padding: "12px 18px" }}>
            {p.reading.map(([label, url]) => <p key={url} style={{ margin: "4px 0" }}><a href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a></p>)}
          </div>
        </div>
      ) : null}
      {p.adrs.length ? (
        <div className="figpanel reveal">
          <div className="fighd"><b>Decision records from this hall</b></div>
          <div className="figbd">
            <div className="chips" style={{ margin: 0 }}>
              {p.adrs.map((a) => (
                <Link className="chip iris" key={a.id} href={`/adr/${a.slug}/`} title={a.title}>ADR-{a.id} · {a.title.length > 44 ? a.title.slice(0, 44) + "…" : a.title}</Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}
      {p.claimCount > 0 ? (
        <div className="notice reveal"><b>Provenance.</b> {p.claimCount} checked claim{p.claimCount === 1 ? "" : "s"} back this hall — see the <Link href="/about/">claims registry</Link>. Everything else here is illustrative.</div>
      ) : null}
    </div>
    <BookBlock id={p.id} b={p.book} />
  </>;
}
