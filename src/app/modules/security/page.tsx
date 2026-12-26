import { readFileSync } from "node:fs";
import Diagram from "../idempotency/diagram";
import { diagrams, sections, prompt } from "../../../data/security";
export default function Page() {
  return <><h1>Prompt injection, authorization and tenancy</h1>{diagrams.map((d) => <Diagram key={d} source={d} />)}
    {sections.map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <h2 className="font-bold mt-4">Code</h2><pre className="overflow-x-auto text-sm">{readFileSync("src/lib/policy.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Quarantined summarizer prompt (not a security boundary)</h2><pre className="whitespace-pre-wrap text-sm">{prompt}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://genai.owasp.org/llmrisk/llm01-prompt-injection/">OWASP LLM01:2025 Prompt Injection</a></p></>;
}
