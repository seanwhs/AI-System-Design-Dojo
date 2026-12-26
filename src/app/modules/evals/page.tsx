import { readFileSync } from "node:fs";
import Diagram from "../idempotency/diagram";
import { diagrams, sections, prompt } from "../../../data/evals";
export default function Page() {
  return <><h1>Evaluation and release gates</h1>{diagrams.map((d) => <Diagram key={d} source={d} />)}
    {sections.map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <h2 className="font-bold mt-4">Code</h2><pre className="overflow-x-auto text-sm">{readFileSync("src/lib/evals.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Judge prompt (not a security boundary)</h2><pre className="whitespace-pre-wrap text-sm">{prompt}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://arxiv.org/abs/2306.05685">Zheng et al., Judging LLM-as-a-Judge (2023)</a></p></>;
}
