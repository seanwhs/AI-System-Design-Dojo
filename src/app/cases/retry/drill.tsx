"use client";
import { useState } from "react";
import Saved from "./progress";
import { record } from "../../../lib/persistence";
import Diagram from "../../modules/idempotency/diagram";
export interface Case { id: string; evidence: string; steps: [string, string[], number, string][]; postmortem: [string, string][]; diagrams: string[]; broken?: string; fix: string }
export default function Drill({ id, evidence, steps, postmortem, diagrams, broken, fix }: Case) {
  const [picks, pick] = useState<Record<number, number>>({});
  const [done, finish] = useState(false);
  const score = steps.filter((s, i) => picks[i] === s[2]).length;
  const submit = () => {
    try { record(localStorage, id, score); window.dispatchEvent(new Event("storage")); } catch {}
    finish(true);
  };
  return <><Saved drill={id} /><pre tabIndex={0} className="overflow-x-auto text-sm">{evidence}</pre>
    {steps.map(([q, options, best, why], i) => <fieldset key={q} className="my-4" disabled={done}><legend className="font-bold">{q}</legend>
      {options.map((o, j) => <div key={o}><input type="radio" id={`${i}-${j}`} name={`${i}`} className="!w-auto mr-2" checked={picks[i] === j} onChange={() => pick({ ...picks, [i]: j })} /><label className="!inline" htmlFor={`${i}-${j}`}>{o}</label></div>)}
      {done && <p>{picks[i] === best ? "Correct." : `Best answer: ${options[best]}.`} {why}</p>}</fieldset>)}
    {!done ? <p><button className="border rounded px-3 py-1 mr-3" disabled={Object.keys(picks).length < steps.length} onClick={submit}>Submit decisions</button>
      <button className="underline" onClick={() => finish(true)}>Show walkthrough</button></p>
    : <div aria-live="polite"><p>You chose {score} of {steps.length} best answers.</p>
      <h2 className="font-bold">Postmortem</h2>{postmortem.map(([h, t]) => <p key={h}><strong>{h}.</strong> {t}</p>)}
      {broken !== undefined && <><h2 className="font-bold">{id === "contradiction" ? "Conflict-resolution code" : "The broken code"}</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{broken}</pre></>}
      <h2 className="font-bold">Diagrams</h2>{diagrams.map((d) => <Diagram key={d} source={d} />)}<p>{fix}</p></div>}</>;
}
