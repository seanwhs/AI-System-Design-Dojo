export const KEY = "dojo:progress";
export interface Progress { schemaVersion: 1; id: "progress"; createdAt: string; updatedAt: string; drills: Record<string, { best: number; attempts: number }> }
export type Load = { status: "ok"; data: Progress } | { status: "empty" | "corrupt" | "newer" };
type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isCount = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;
export function parse(raw: string | null): Load {
  if (raw === null) return { status: "empty" };
  try {
    const d: unknown = JSON.parse(raw);
    if (!isObj(d)) return { status: "corrupt" };
    if (typeof d.schemaVersion === "number" && d.schemaVersion > 1) return { status: "newer" };
    const valid = d.schemaVersion === 1 && d.id === "progress" && typeof d.createdAt === "string" && typeof d.updatedAt === "string" &&
      isObj(d.drills) && Object.values(d.drills).every((x) => isObj(x) && isCount(x.best) && isCount(x.attempts));
    return valid ? { status: "ok", data: d as unknown as Progress } : { status: "corrupt" };
  } catch { return { status: "corrupt" }; }
}
/** Returns false if nothing was saved. Never overwrites data it cannot read. */
export function record(s: Storage, drill: string, score: number, now = new Date().toISOString()): boolean {
  try {
    const l = parse(s.getItem(KEY));
    if (l.status === "corrupt" || l.status === "newer") return false;
    const data: Progress = l.status === "ok" ? l.data : { schemaVersion: 1, id: "progress", createdAt: now, updatedAt: now, drills: {} };
    const prev = data.drills[drill] ?? { best: 0, attempts: 0 };
    data.drills[drill] = { best: Math.max(prev.best, score), attempts: prev.attempts + 1 };
    s.setItem(KEY, JSON.stringify({ ...data, updatedAt: now }));
    return true;
  } catch { return false; }
}
