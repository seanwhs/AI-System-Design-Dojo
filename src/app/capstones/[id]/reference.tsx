"use client";
import { useState } from "react";
import Diagram from "@/app/modules/idempotency/diagram";
export default function Reference({ flow, decisions, graded }: { flow: string; decisions: string[]; graded: string[] }) {
  const [open, set] = useState(false);
  if (!open) return <p><button className="border rounded-md px-3 py-1" onClick={() => set(true)}>Show reference design</button></p>;
  return <><h2>Reference design</h2><p>One defensible answer, not the only one.</p><Diagram source={`flowchart TD\n ${flow}`} />
    <h2>Key decisions</h2><ul>{decisions.map((d) => <li key={d}>{d}</li>)}</ul>
    <h2>Your design passes if</h2><ul>{graded.map((d) => <li key={d}>{d}</li>)}</ul></>;
}
