import { readFileSync } from "node:fs";
import Grids from "@/components/grids";
import { depth, grids, rollout } from "@/data/control-plane-deep";
import Diagram, { Figures } from "@/components/diagram";
import { FIGS } from "@/data/figs";
import AdrBlock from "@/components/adr-block";
import { diagrams, sections, prompt } from "../../../data/control-plane";
import Book, { ChapterPager } from "@/components/book";
import { chapter } from "@/data/control-plane-book";
export const metadata = { title: "AI control plane and routing" };
export default function Page() {
  return <><h1>AI control plane and routing</h1>{[...diagrams, rollout].map((d) => <Diagram key={d} source={d} />)}
    <Figures items={FIGS["control-plane"] ?? []} />
    {[...sections.slice(0, 2), ...depth, ...sections.slice(3)].map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <Grids grids={grids} />
    <AdrBlock module="control-plane" />
    <Book chapter={chapter} />
    <h2>Python: routing, canary and validation</h2><pre tabIndex={0}>{readFileSync("examples/control_plane.py", "utf8")}</pre>
    <h2 className="font-bold mt-4">Code</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{readFileSync("src/lib/router.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Classifier prompt (not a security boundary)</h2><pre tabIndex={0} className="whitespace-pre-wrap text-sm">{prompt}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker">Microsoft: Circuit Breaker pattern</a></p><ChapterPager current="control-plane" /></>;
}
