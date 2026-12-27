import { CLAIMS } from "@/data/claims";
export default function Provenance({ module }: { module: string }) {
  const mine = CLAIMS.filter((c) => c.module === module);
  return <details className="mb-6 rounded-lg border p-3 text-sm"><summary className="cursor-pointer font-medium">{mine.length} checked claims. Treat everything else on this page as unverified.</summary>
    <ul>{mine.map((c) => <li key={c.claim}>{c.claim} <a href={c.url}>Source</a> ({c.seen === "page" ? "page read" : "excerpt only"}, {c.checked})</li>)}</ul></details>;
}
