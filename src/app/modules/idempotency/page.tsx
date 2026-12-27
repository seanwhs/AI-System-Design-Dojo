import { readFileSync } from "node:fs";
import { diagram, sections, extraDiagrams, extraSections, prompt } from "../../../data/idempotency";
import Grids from "@/components/grids";
import { depth, grids } from "@/data/idempotency-deep";
import Diagram, { Figures } from "@/components/diagram";
import { FIGS } from "@/data/figs";
import AdrBlock from "@/components/adr-block";
import Book, { ChapterPager } from "@/components/book";
import { chapter } from "@/data/idempotency-book";
export const metadata = { title: "Idempotency and retry-safe tool execution" };
export default function Page() {
  return <><h1>Idempotency and retry-safe tool execution</h1>{[diagram, ...extraDiagrams].map((d) => <Diagram key={d} source={d} />)}
    <Figures items={FIGS["idempotency"] ?? []} />
    {[...sections.slice(0, 3), ...depth, ...sections.slice(4), ...extraSections.slice(1)].map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <h2 className="font-bold mt-4">Code</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{readFileSync("src/lib/idempotency.ts", "utf8")}</pre>
    <Grids grids={grids} />
    <AdrBlock module="idempotency" />
    <Book chapter={chapter} />
    <h2 className="font-bold mt-4">Python claim</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{readFileSync("examples/claim.py", "utf8")}</pre>
    <h2 className="font-bold mt-4">Proposal prompt (not a security boundary)</h2><pre tabIndex={0} className="whitespace-pre-wrap text-sm">{prompt}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://docs.stripe.com/api/idempotent_requests">Stripe: idempotent requests</a> and <a href="https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/">AWS Builders&apos; Library: safe retries</a> (checked 2026-12-26). Vendor practice, not universal rules.</p><ChapterPager current="idempotency" /></>;
}
