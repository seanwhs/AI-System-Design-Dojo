import { readFileSync } from "node:fs";
import Diagram from "../idempotency/diagram";
import { diagrams, sections, prompt } from "../../../data/control-plane";
export default function Page() {
  return <><h1>AI control plane and routing</h1>{diagrams.map((d) => <Diagram key={d} source={d} />)}
    {sections.map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <h2 className="font-bold mt-4">Code</h2><pre className="overflow-x-auto text-sm">{readFileSync("src/lib/router.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Classifier prompt (not a security boundary)</h2><pre className="whitespace-pre-wrap text-sm">{prompt}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker">Microsoft: Circuit Breaker pattern</a></p></>;
}
