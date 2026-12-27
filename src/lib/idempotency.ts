export type State = { status: "pending" | "unknown" } | { status: "done"; receipt: string };
export type Rec = State & { fingerprint: string };
export interface Store {
  /** Must be atomic: insert if absent, else return the existing record. */
  claim(key: string, fingerprint: string): Promise<Rec | null>;
  save(key: string, rec: Rec): Promise<void>;
}
export class MemoryStore implements Store {
  private m = new Map<string, Rec>();
  async claim(k: string, fingerprint: string) {
    const found = this.m.get(k);
    if (!found) this.m.set(k, { status: "pending", fingerprint });
    return found ?? null;
  }
  async save(k: string, r: Rec) { this.m.set(k, r); }
}
export type Result =
  | { ok: true; receipt: string; replayed: boolean }
  | { ok: false; error: "invalid" | "forbidden" | "mismatch" | "in_progress" | "outcome_unknown" };
export interface Call {
  tenant: string; key: string; args: string; allowed: boolean; timeoutMs: number; store: Store;
  run(key: string, signal: AbortSignal): Promise<string>;
  log(event: string, key: string): void;
}
/** Tool guarantees nothing was applied, so retrying is safe. */
export class NotApplied extends Error {}

export async function execute(c: Call): Promise<Result> {
  if (!c.tenant || !c.key || !(c.timeoutMs > 0)) return { ok: false, error: "invalid" };
  if (!c.allowed) return { ok: false, error: "forbidden" };
  const key = JSON.stringify([c.tenant, c.key]);
  const prior = await c.store.claim(key, c.args);
  if (prior) {
    if (prior.fingerprint !== c.args) return { ok: false, error: "mismatch" };
    if (prior.status === "done") return { ok: true, receipt: prior.receipt, replayed: true };
    return { ok: false, error: prior.status === "pending" ? "in_progress" : "outcome_unknown" };
  }
  const signal = AbortSignal.timeout(c.timeoutMs);
  try {
    const receipt = await Promise.race([attempt(c, key, signal), new Promise<never>((_, reject) =>
      signal.addEventListener("abort", () => reject(signal.reason), { once: true }))]);
    await c.store.save(key, { status: "done", receipt, fingerprint: c.args });
    c.log("done", key);
    return { ok: true, receipt, replayed: false };
  } catch {
    // The side effect may have happened. Never run it again blindly.
    await c.store.save(key, { status: "unknown", fingerprint: c.args });
    c.log("outcome_unknown", key);
    return { ok: false, error: "outcome_unknown" };
  }
}
async function attempt(c: Call, key: string, signal: AbortSignal): Promise<string> {
  for (let n = 1; ; n++) {
    try { return await c.run(key, signal); }
    catch (e) {
      if (!(e instanceof NotApplied) || n === 3 || signal.aborted) throw e;
      await new Promise((r) => setTimeout(r, Math.random() * 2 ** n));
    }
  }
}
/** Recovery: ask the tool what happened to an unknown operation. Never re-runs it. */
export async function reconcile(c: Call, lookup: (key: string) => Promise<string | null>): Promise<Result> {
  if (!c.allowed) return { ok: false, error: "forbidden" };
  const key = JSON.stringify([c.tenant, c.key]);
  const rec = await c.store.claim(key, c.args);
  if (rec && rec.fingerprint !== c.args) return { ok: false, error: "mismatch" };
  const receipt = rec ? await lookup(key) : null;
  if (!receipt) return { ok: false, error: "outcome_unknown" };
  await c.store.save(key, { status: "done", receipt, fingerprint: c.args });
  return { ok: true, receipt, replayed: true };
}
