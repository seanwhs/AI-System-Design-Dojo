"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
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
  return <><h1>Learning paths</h1><p>Follow the order shown. Marking a module read is not mastery: check your drill scores too.</p>
    {PATHS.map((p) => <section key={p.name}><h2>{p.name}</h2><p>{p.focus}. {p.modules.filter((m) => read.includes(m)).length} of {p.modules.length} modules read.</p>
      {p.modules.map((m) => <label key={m}><Link href={`/modules/${m}/`}>{TITLES[m]}</Link><span><input type="checkbox" checked={read.includes(m)} onChange={() => toggle(m)} aria-label={`Mark ${TITLES[m]} read`} /> read</span></label>)}
      <ul>{p.drills.map((d) => <li key={d}><Link href={`/cases/${d}/`}>Drill: {d}</Link>: {drills[d] ? `best ${drills[d].best} of 8` : "not attempted"}</li>)}</ul></section>)}</>;
}
