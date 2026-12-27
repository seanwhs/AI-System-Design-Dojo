import { readFileSync } from "node:fs";
import Grids from "@/components/grids";
import { depth, grids, loop } from "@/data/evals-deep";
import Diagram, { Figures } from "@/components/diagram";
import { FIGS } from "@/data/figs";
import AdrBlock from "@/components/adr-block";
import { diagrams, sections, prompt } from "../../../data/evals";
import Book, { ChapterPager } from "@/components/book";
import { chapter } from "@/data/evals-book";
export const metadata = { title: "Evaluation and release gates" };
export default function Page() {
  return <><h1>Evaluation and release gates</h1>{[...diagrams, loop].map((d) => <Diagram key={d} source={d} />)}
    <Figures items={FIGS["evals"] ?? []} />
    {[...sections.slice(0, 2), ...depth, ...sections.slice(3)].map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <Grids grids={grids} />
    <AdrBlock module="evals" />
    <Book chapter={chapter} />
    <h2>Python: intervals, paired test, ranking and calibration</h2><pre tabIndex={0}>{readFileSync("examples/evals.py", "utf8")}</pre>
    <h2 className="font-bold mt-4">Code</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{readFileSync("src/lib/evals.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Judge prompt (not a security boundary)</h2><pre tabIndex={0} className="whitespace-pre-wrap text-sm">{prompt}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://arxiv.org/abs/2306.05685">Zheng et al., Judging LLM-as-a-Judge (2023)</a></p><ChapterPager current="evals" /></>;
}
