import { readFileSync } from "node:fs";
import Grids from "@/components/grids";
import { depth, grids, recovery } from "@/data/agents-deep";
import Diagram, { Figures } from "@/components/diagram";
import { FIGS } from "@/data/figs";
import AdrBlock from "@/components/adr-block";
import { diagrams, sections, prompt } from "../../../data/agents";
import Book, { ChapterPager } from "@/components/book";
import { chapter } from "@/data/agents-book";
export const metadata = { title: "Bounded agents and human approval" };
export default function Page() {
  return <><h1>Bounded agents and human approval</h1>{[...diagrams, recovery].map((d) => <Diagram key={d} source={d} />)}
    <Figures items={FIGS["agents"] ?? []} />
    {[...sections.slice(0, 2), ...depth, ...sections.slice(3)].map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <Grids grids={grids} />
    <AdrBlock module="agents" />
    <Book chapter={chapter} />
    <h2>Python: bounded loop</h2><pre tabIndex={0}>{readFileSync("examples/agent.py", "utf8")}</pre>
    <h2 className="font-bold mt-4">Code</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{readFileSync("src/lib/agent.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Planner prompt (not a security boundary)</h2><pre tabIndex={0} className="whitespace-pre-wrap text-sm">{prompt}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://www.anthropic.com/research/building-effective-agents">Anthropic: Building effective agents (2024)</a></p><p><a href="https://genai.owasp.org/llmrisk/llm062025-excessive-agency/">OWASP LLM06:2025 Excessive Agency</a></p><ChapterPager current="agents" /></>;
}
