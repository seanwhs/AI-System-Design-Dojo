import { readFileSync } from "node:fs";
import Grids from "@/components/grids";
import { depth, grids, path } from "@/data/inference-deep";
import Diagram, { Figures } from "@/components/diagram";
import { FIGS } from "@/data/figs";
import AdrBlock from "@/components/adr-block";
import { diagrams, sections } from "../../../data/inference";
import Book, { ChapterPager } from "@/components/book";
import { chapter } from "@/data/inference-book";
export const metadata = { title: "Inference scheduling and admission control" };
export default function Page() {
  return <><h1>Inference scheduling and admission control</h1>{[...diagrams, path].map((d) => <Diagram key={d} source={d} />)}
    <Figures items={FIGS["inference"] ?? []} />
    {[...sections.slice(0, 2), ...depth, ...sections.slice(3)].map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    <Grids grids={grids} />
    <AdrBlock module="inference" />
    <Book chapter={chapter} />
    <h2>Python: sizing and batching</h2><pre tabIndex={0}>{readFileSync("examples/inference.py", "utf8")}</pre>
    <h2 className="font-bold mt-4">Code</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{readFileSync("src/lib/scheduler.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://arxiv.org/abs/2309.06180">Kwon et al., PagedAttention and vLLM (2023)</a></p><p><a href="https://arxiv.org/abs/2312.07104">Zheng et al., SGLang and RadixAttention</a></p><p><a href="https://github.com/huggingface/text-generation-inference/blob/main/docs/source/index.md">TGI maintenance notice</a></p><ChapterPager current="inference" /></>;
}
