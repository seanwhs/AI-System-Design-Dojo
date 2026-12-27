import { readFileSync } from "node:fs";
import Grids from "@/components/grids";
import { depth, grids, attack } from "@/data/security-deep";
import Diagram, { Figures } from "@/components/diagram";
import { FIGS } from "@/data/figs";
import AdrBlock from "@/components/adr-block";
import { diagrams, sections, prompt } from "../../../data/security";
import Book, { ChapterPager } from "@/components/book";
import { chapter } from "@/data/security-book";
export const metadata = { title: "Prompt injection, authorization and tenancy" };
export default function Page() {
  return <><h1>Prompt injection, authorization and tenancy</h1>{[...diagrams, attack].map((d) => <Diagram key={d} source={d} />)}
    <Figures items={FIGS["security"] ?? []} />
    {[...sections.slice(0, 2), ...depth, ...sections.slice(4)].map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <Grids grids={grids} />
    <AdrBlock module="security" />
    <Book chapter={chapter} />
    <h2>Python: controls tested against the attacks</h2><pre tabIndex={0}>{readFileSync("examples/security.py", "utf8")}</pre>
    <h2 className="font-bold mt-4">Code</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{readFileSync("src/lib/policy.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Quarantined summarizer prompt (not a security boundary)</h2><pre tabIndex={0} className="whitespace-pre-wrap text-sm">{prompt}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://genai.owasp.org/llmrisk/llm01-prompt-injection/">OWASP LLM01:2025 Prompt Injection</a></p><p><a href="https://genai.owasp.org/llmrisk/llm062025-excessive-agency/">OWASP LLM06:2025 Excessive Agency</a></p><ChapterPager current="security" /></>;
}
