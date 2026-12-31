"use client";
import Link from "next/link";
import { MODULE_META, moduleOrder } from "@/data/meta";
import { BOOKS } from "@/lib/search";
import { BELTS, useProgress } from "@/lib/progress";

export function StatRow({ stats }: { stats: [string, string][] }) {
  return (
    <div className="stats reveal">
      {stats.map(([n, l]) => <div className="stat" key={l}><b>{n}</b><span>{l}</span></div>)}
    </div>
  );
}

export function BeltCards() {
  const progress = useProgress();
  return (
    <div className="path-grid">
      {BELTS.map((b) => (
        <Link className="beltcard reveal" href={b.route} key={b.name} role="link">
          <div className="belt" style={{ background: b.hue }} />
          <h3>{b.name}</h3><p>{b.desc}</p>
          <div className="meta">{progress.mounted && progress.xp >= b.min ? "earned" : `${b.min} XP to wear`}</div>
          <div className="fill" style={{ background: b.hue, width: progress.mounted && progress.xp >= b.min ? "100%" : "0" }} />
        </Link>
      ))}
    </div>
  );
}

export function HallCard({ id }: { id: string }) {
  const meta = MODULE_META[id];
  const bk = BOOKS[id];
  const progress = useProgress();
  if (!meta || !bk) return null;
  const read = progress.mounted && progress.data.read.includes(id);
  return (
    <div className="card hallcard reveal">
      {read ? <span className="readmark">✓ read</span> : null}
      <div className="ic">{meta.icon}</div>
      <div className="row"><h3><Link href={`/halls/${id}/`}>{meta.title}</Link></h3><span className="mins">{bk.minutes} min</span></div>
      <p>{meta.subtitle}</p>
      <div className="chips">
        <span className="chip">{bk.difficulty}</span>
        <span className="chip iris">{(bk.patterns ?? []).length} patterns</span>
        <span className="chip coral">{(bk.antipatterns ?? []).length} anti-patterns</span>
        <span className="chip amber">{(bk.interview ?? []).length} interview Qs</span>
      </div>
    </div>
  );
}

export function HallsGrid() {
  return <div className="grid g3" style={{ marginTop: 24 }}>{moduleOrder.map((id) => <HallCard id={id} key={id} />)}</div>;
}

export function Pager({ prev, next }: { prev?: [string, string]; next?: [string, string] }) {
  const back = prev ? <Link href={prev[0]} className="prev"><span className="dir">◀ previous</span><span className="pt">{prev[1]}</span></Link> : <span style={{ flex: 1 }} />;
  const fwd = next ? <Link href={next[0]} className="next"><span className="dir">next ▶</span><span className="pt">{next[1]}</span></Link> : <span style={{ flex: 1 }} />;
  return <div className="pager">{back}{fwd}</div>;
}
