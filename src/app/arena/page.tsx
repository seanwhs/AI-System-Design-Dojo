"use client";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { HEAD, ROWS } from "@/data/arena";
import { agents, hosting } from "@/lib/arena";
const fmt = (n: number) => Math.round(n).toLocaleString("en");
function Slider({ label, value, set, min, max, step = 1 }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number }) {
  return <label><span>{label}: <strong>{fmt(value)}</strong></span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} /></label>;
}
export default function Arena() {
  const [req, setReq] = useState(1_000_000), [fixed, setFixed] = useState(8000);
  const [steps, setSteps] = useState(8), [workers, setWorkers] = useState(2), [handoff, setHandoff] = useState(3000);
  const h = hosting(req, 5, fixed, 1), a = agents(steps, 2000, 1000, workers, handoff);
  return <><h1>Trade-off arena</h1><p>Move the assumptions and watch the cheaper option change. All prices and token counts are illustrative.</p>
    <h2>Hosted or self-hosted</h2><p>Assumes $5 hosted and $1 self-hosted variable cost per 1,000 requests, equal quality and enough capacity.</p>
    <Slider label="Requests per month" value={req} set={setReq} min={0} max={5_000_000} step={100_000} />
    <Slider label="Self-hosted fixed cost ($)" value={fixed} set={setFixed} min={1000} max={30000} step={1000} />
    <p aria-live="polite">Hosted ${fmt(h.hosted)}, self-hosted ${fmt(h.self)}. <strong>{h.hosted === h.self ? "Break-even." : h.hosted < h.self ? "Hosted is cheaper." : "Self-hosted is cheaper."}</strong></p>
    <h2>Single or multiple agents</h2><p>Input tokens only, with 2,000 on a first call and 1,000 added per step. It says nothing about success rate.</p>
    <Slider label="Total steps" value={steps} set={setSteps} min={1} max={30} />
    <Slider label="Workers" value={workers} set={setWorkers} min={2} max={6} />
    <Slider label="Handoff tokens per worker" value={handoff} set={setHandoff} min={0} max={20000} step={500} />
    <p aria-live="polite">Single {fmt(a.single)} tokens, multiple {fmt(a.multi)}. <strong>{a.single === a.multi ? "Equal." : a.single < a.multi ? "Single uses fewer." : "Multiple uses fewer."}</strong></p>
    <h2>All comparisons</h2><p>Starting points to test against your own workload, not rankings.</p>
    <Table><TableHeader><TableRow>{HEAD.map((x) => <TableHead key={x}>{x}</TableHead>)}</TableRow></TableHeader>
      <TableBody>{ROWS.map((r) => <TableRow key={r[0]}>{r.map((c, i) => <TableCell key={i} className="min-w-36 whitespace-normal align-top">{c}</TableCell>)}</TableRow>)}</TableBody></Table></>;
}
