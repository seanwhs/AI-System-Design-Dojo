export type Source = "system_record" | "user" | "model_summary";
export interface Fact { key: string; value: string; source: Source; turn: number }
const rank: Record<Source, number> = { system_record: 3, user: 2, model_summary: 1 };
/** Higher authority wins, then recency. Superseded and disputed facts stay visible. */
export function reconcile(facts: Fact[]) {
  const current = new Map<string, Fact>(), superseded: Fact[] = [], conflicts = new Set<string>();
  for (const f of [...facts].sort((a, b) => a.turn - b.turn)) {
    const old = current.get(f.key);
    if (!old || rank[f.source] >= rank[old.source]) {
      if (old && old.value !== f.value) superseded.push(old);
      if (!old || rank[f.source] > rank[old.source] || old.value === f.value) conflicts.delete(f.key);
      current.set(f.key, f);
    } else if (old.value !== f.value) {
      superseded.push(f);
      if (f.source === "user") conflicts.add(f.key); // the user disputes a record
    }
  }
  return { current: [...current.values()], superseded, conflicts: [...conflicts] };
}
