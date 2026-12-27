import { readFileSync } from "node:fs";
import Grids from "@/components/grids";
import { depth, grids, guard } from "@/data/economics-deep";
import Diagram, { Figures } from "@/components/diagram";
import { FIGS } from "@/data/figs";
import AdrBlock from "@/components/adr-block";
import { diagrams, sections } from "../../../data/economics";
import Book, { ChapterPager } from "@/components/book";
import { chapter } from "@/data/economics-book";
export const metadata = { title: "Cost attribution and unit economics" };
export default function Page() {
  return <><h1>Cost attribution and unit economics</h1>{[...diagrams, guard].map((d) => <Diagram key={d} source={d} />)}
    <Figures items={FIGS["economics"] ?? []} />
    {[...sections.slice(0, 2), ...depth, ...sections.slice(3)].map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <Grids grids={grids} />
    <AdrBlock module="economics" />
    <Book chapter={chapter} />
    <h2>Python: cache, GPU allocation, cost per success</h2><pre tabIndex={0}>{readFileSync("examples/economics.py", "utf8")}</pre>
    <h2 className="font-bold mt-4">Code</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{readFileSync("src/lib/ledger.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://www.finops.org/framework/capabilities/unit-economics/">FinOps Foundation: Unit Economics</a></p><ChapterPager current="economics" /></>;
}
