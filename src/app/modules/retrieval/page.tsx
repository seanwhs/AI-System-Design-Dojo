import { readFileSync } from "node:fs";
import Diagram from "../idempotency/diagram";
import { diagrams, sections, prompt } from "../../../data/retrieval";
export default function Page() {
  return <><h1>Hybrid retrieval and embedding migration</h1>{diagrams.map((d) => <Diagram key={d} source={d} />)}
    {sections.map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <h2 className="font-bold mt-4">Code</h2><pre className="overflow-x-auto text-sm">{readFileSync("src/lib/retrieval.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Answer prompt</h2><pre className="whitespace-pre-wrap text-sm">{prompt}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf">Cormack, Clarke and Büttcher, reciprocal rank fusion (SIGIR 2009)</a></p></>;
}
