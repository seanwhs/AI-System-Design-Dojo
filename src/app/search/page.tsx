"use client";
import Link from "next/link";
import { useState } from "react";
import { search, TITLES } from "@/lib/search";
export default function Page() {
  const [q, set] = useState("");
  const hits = search(q);
  return <><h1>Search the modules</h1>
    <input type="search" aria-label="Search the modules" className="w-full" placeholder="Try: idempotency key, denial of wallet, recall" value={q} onChange={(e) => set(e.target.value)} />
    <p aria-live="polite">{q.trim() ? `${hits.length} results shown (20 at most)` : "Matches lesson text and tables, not code."}</p>
    <ul>{hits.map((h, i) => <li key={i}><Link href={`/modules/${h.module}/`}>{TITLES[h.module]}: {h.heading}</Link><p>{h.text.slice(0, 180)}</p></li>)}</ul></>;
}
