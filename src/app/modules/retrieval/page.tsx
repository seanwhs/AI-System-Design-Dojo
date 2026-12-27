import { readFileSync } from "node:fs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { depth, grids } from "@/data/retrieval-deep";
import Diagram, { Figures } from "@/components/diagram";
import { FIGS } from "@/data/figs";
import AdrBlock from "@/components/adr-block";
import { diagrams, sections, prompt } from "../../../data/retrieval";
import Book, { ChapterPager } from "@/components/book";
import { chapter } from "@/data/retrieval-book";
export const metadata = { title: "Hybrid retrieval and embedding migration" };
export default function Page() {
  return <><h1>Hybrid retrieval and embedding migration</h1>{diagrams.map((d) => <Diagram key={d} source={d} />)}
    <Figures items={FIGS["retrieval"] ?? []} />
    {[...sections.slice(0, 2), ...depth, ...sections.slice(3)].map(([h, items]) => <section key={h}><h2 className="font-bold mt-4">{h}</h2><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    {grids.map((g) => <section key={g.title}><h2>{g.title}</h2><Table><TableHeader><TableRow>{g.head.map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader><TableBody>{g.rows.map((r) => <TableRow key={r[0]}>{r.map((c, i) => <TableCell key={i} className="whitespace-normal align-top">{c}</TableCell>)}</TableRow>)}</TableBody></Table></section>)}
    <AdrBlock module="retrieval" />
    <Book chapter={chapter} />
    <h2>Python: hybrid search end to end</h2><pre tabIndex={0}>{readFileSync("examples/retrieval.py", "utf8")}</pre>
    <h2 className="font-bold mt-4">Code</h2><pre tabIndex={0} className="overflow-x-auto text-sm">{readFileSync("src/lib/retrieval.ts", "utf8")}</pre>
    <h2 className="font-bold mt-4">Answer prompt</h2><pre tabIndex={0} className="whitespace-pre-wrap text-sm">{prompt}</pre>
    <h2 className="font-bold mt-4">Reading</h2><p><a href="https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf">Cormack, Clarke and Büttcher, reciprocal rank fusion (SIGIR 2009)</a></p><p><a href="https://arxiv.org/abs/1603.09320">Malkov and Yashunin, HNSW</a></p><ChapterPager current="retrieval" /></>;
}
