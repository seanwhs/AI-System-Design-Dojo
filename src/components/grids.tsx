import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
export interface Grid { title: string; head: string[]; rows: string[][] }
export default function Grids({ grids }: { grids: Grid[] }) {
  return grids.map((g) => <section key={g.title}><h2>{g.title}</h2><Table><TableHeader><TableRow>{g.head.map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{g.rows.map((r) => <TableRow key={r[0]}>{r.map((c, i) => <TableCell key={i} className="whitespace-normal align-top">{c}</TableCell>)}</TableRow>)}</TableBody></Table></section>);
}
