export interface Chunk { id: string; tenant: string; embeddingVersion: string }
export function rrf(lists: string[][], k = 60): string[] {
  const s = new Map<string, number>();
  for (const l of lists) [...new Set(l)].forEach((id, i) => s.set(id, (s.get(id) ?? 0) + 1 / (k + i + 1)));
  return [...s].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([id]) => id);
}
export type Search = { ok: true; ids: string[] } | { ok: false; error: "version_mismatch" };
/** dense and sparse are ranked candidates. Production must also filter by tenant inside the index query. */
export function hybrid(tenant: string, queryVersion: string, dense: Chunk[], sparse: Chunk[], limit: number): Search {
  const mine = (l: Chunk[]) => l.filter((c) => c.tenant === tenant);
  if (mine(dense).some((c) => c.embeddingVersion !== queryVersion)) return { ok: false, error: "version_mismatch" };
  return { ok: true, ids: rrf([mine(dense), mine(sparse)].map((l) => l.map((c) => c.id))).slice(0, limit) };
}
export function recallAtK(retrieved: string[], relevant: string[], k: number): number {
  if (!relevant.length) throw new Error("golden query needs a relevant document");
  const top = new Set(retrieved.slice(0, k));
  return relevant.filter((id) => top.has(id)).length / new Set(relevant).size;
}
