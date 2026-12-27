"use client";
import { useState } from "react";
import { grade, RUBRIC } from "@/lib/grader";
export default function Grader() {
  const [met, set] = useState<Record<string, number[]>>({});
  const results = Object.keys(RUBRIC).map((d) => ({ d, ...grade(d, new Set(met[d])) }));
  const lowest = Math.min(...results.map((r) => r.score));
  const toggle = (d: string, i: number) => set((m) => { const c = m[d] ?? []; return { ...m, [d]: c.includes(i) ? c.filter((x) => x !== i) : [...c, i] }; });
  return <><h1>Design grader</h1><p>Tick only what you could show evidence for. Levels are cumulative, so a gap caps the score. Nothing is sent or saved.</p>
    <p aria-live="polite"><strong>Total {results.reduce((s, r) => s + r.score, 0)} of 60. Weakest score {lowest}:</strong> {results.filter((r) => r.score === lowest).map((r) => r.d).join(", ")}.</p>
    {results.map((r) => <fieldset key={r.d} className="my-4"><legend className="font-semibold">{r.d}: {r.score} of 5</legend>
      {RUBRIC[r.d]!.map((text, i) => <label key={text} className="!justify-start"><input type="checkbox" checked={met[r.d]?.includes(i) ?? false} onChange={() => toggle(r.d, i)} />{i + 1}. {text}</label>)}
      <p>{r.next ? <>Improve next: <strong>{r.next}</strong>.</> : "All levels evidenced."}{r.ignored > 0 && ` ${r.ignored} higher item(s) do not count until the gap is closed.`}</p></fieldset>)}</>;
}
