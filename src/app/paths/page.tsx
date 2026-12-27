"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { PATHS, READ_KEY, parseRead } from "@/lib/paths";
import { KEY, parse } from "@/lib/persistence";
import { TITLES } from "@/lib/search";
const subscribe = (f: () => void) => { window.addEventListener("storage", f); return () => window.removeEventListener("storage", f); };
const get = (k: string) => () => { try { return localStorage.getItem(k); } catch { return null; } };
export default function Page() {
  const read = parseRead(useSyncExternalStore(subscribe, get(READ_KEY), () => null));
  const progress = parse(useSyncExternalStore(subscribe, get(KEY), () => null));
  const drills = progress.status === "ok" ? progress.data.drills : {};
  const toggle = (m: string) => {
    try { localStorage.setItem(READ_KEY, JSON.stringify(read.includes(m) ? read.filter((x) => x !== m) : [...read, m])); } catch {}
    window.dispatchEvent(new Event("storage"));
  };
  return <><p className="kicker">Curriculum</p><h1>Learning paths</h1>
    <p className="lede">Five routes through the book, one per role. Follow the order shown — later chapters cite earlier ones heavily. Marking a module read is not mastery: the drill scores next to each route are the second number that matters, and both live only in your browser.</p>
    {PATHS.map((p) => <section key={p.name}><h2>{p.name}</h2><p>{p.about}</p><p className="text-sm text-muted-foreground">Focus: {p.focus}. {p.modules.filter((m) => read.includes(m)).length} of {p.modules.length} modules read.</p>
      <div className="card-grid">{p.modules.map((m) => <Card key={m} className="h-full"><CardContent className="flex items-center justify-between gap-3 p-4">
        <Link href={`/modules/${m}/`} className="min-w-0 truncate font-medium hover:underline">{TITLES[m]}</Link>
        <label className="!m-0 inline-flex shrink-0 items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={read.includes(m)} onChange={() => toggle(m)} aria-label={`Mark ${TITLES[m]} read`} /> read</label>
      </CardContent></Card>)}</div>
      <ul>{p.drills.map((d) => <li key={d}><Link href={`/cases/${d}/`}>Drill: {d}</Link>: {drills[d] ? `best ${drills[d].best} of 8` : "not attempted"}</li>)}</ul></section>)}</>;
}
