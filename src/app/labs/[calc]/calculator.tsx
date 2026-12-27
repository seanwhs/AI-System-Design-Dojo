"use client";
import { useState } from "react";
import { CALCS, PROFILES, validate, type Values } from "../../../lib/calculators";
const fmt = (x: number) => x.toLocaleString("en", { maximumFractionDigits: 4 });
export default function Calculator({ id }: { id: string }) {
  const c = CALCS[id]!;
  const [v, set] = useState<Values>(() => Object.fromEntries(c.fields.map(([k, , d]) => [k, d])));
  const error = validate(c, v), r = error ? null : c.run(v);
  return <><h1>{c.title}</h1>
    {c.fields.some(([k]) => k === "steps" || k === "requests") && <p><label htmlFor="profile">Illustrative profile</label>
      <select id="profile" defaultValue="" onChange={(e) => set({ ...v, ...Object.fromEntries(Object.entries(PROFILES[e.target.value] ?? {}).filter(([k]) => k in v)) })}>
        <option value="" disabled>Choose</option>{Object.keys(PROFILES).map((p) => <option key={p}>{p}</option>)}</select></p>}
    {c.fields.map(([k, label]) => <label key={k}>{label}<input type="number" min={0} step="any" value={v[k]} onChange={(e) => set({ ...v, [k]: e.target.valueAsNumber })} /></label>)}
    {c.formula.map((f) => <p key={f}><code>{f}</code></p>)}
    <div aria-live="polite">{r ? <>{r.steps.map(([l, x]) => <p key={l}>{l}: {fmt(x)}</p>)}<p><strong>Result: {fmt(r.total)} {c.unit}</strong></p>
      <h2 className="font-bold">Change in result if one input rises 10%</h2>
      <ul>{c.fields.map(([k, label]) => { const next = { ...v, [k]: (v[k] ?? 0) * 1.1 };
        return validate(c, next) ? null : <li key={k}>{label}: {fmt(c.run(next).total - r.total)}</li>; })}</ul></> : <p role="alert">{error}</p>}</div>
    <p>{c.notes} Default prices are placeholders: enter your provider&apos;s current rates.</p></>;
}
