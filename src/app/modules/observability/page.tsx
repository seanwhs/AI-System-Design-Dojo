import { readFileSync } from "node:fs";
import Grids from "@/components/grids";
import { depth, grids, trace } from "@/data/observability-deep";
import Diagram, { Figures } from "@/components/diagram";
import { FIGS } from "@/data/figs";
import AdrBlock from "@/components/adr-block";
import { diagrams, sections } from "../../../data/observability";
import Book, { ChapterPager } from "@/components/book";
import { chapter } from "@/data/observability-book";
export const metadata = { title: "Observability, SLOs and silent failures" };
export default function Page() {
  return <><h1>Observability, SLOs and silent failures</h1>{[...diagrams, trace].map((d) => <Diagram key={d} source={d} />)}
    <Figures items={FIGS["observability"] ?? []} />
    {[...sections.slice(0, 2), ...depth, ...sections.slice(3)].map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <Grids grids={grids} />
    <AdrBlock module="observability" />
    <Book chapter={chapter} />
    <h2>Python: alerts and span attributes</h2><pre tabIndex={0}>{readFileSync("examples/observability.py", "utf8")}</pre>
    <h2 className="font-bold mt-4">Code</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{readFileSync("src/lib/slo.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://sre.google/workbook/alerting-on-slos/">Google SRE Workbook: Alerting on SLOs</a></p><p><a href="https://dev.to/shubhampalriwala/opentelemetry-genai-semantic-conventions-what-they-cover-their-status-in-2026-and-which-tools-4nhk">Status of the GenAI conventions (secondary source, 2026)</a></p><ChapterPager current="observability" /></>;
}
