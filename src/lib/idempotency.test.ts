import { expect, test, vi } from "vitest";
import { execute, reconcile, NotApplied, MemoryStore, type Call } from "./idempotency";
const make = (o: Partial<Call> = {}): Call => ({ tenant: "t1", key: "k", args: "restart:db", allowed: true,
  timeoutMs: 20, store: new MemoryStore(), run: vi.fn(async () => "r1"), log: () => {}, ...o });
test("duplicate replays without running again", async () => {
  const c = make(); await execute(c);
  expect(await execute(c)).toEqual({ ok: true, receipt: "r1", replayed: true });
  expect(c.run).toHaveBeenCalledTimes(1);
});
test("concurrent duplicates run once", async () => {
  const c = make(); await Promise.all([execute(c), execute(c)]);
  expect(c.run).toHaveBeenCalledTimes(1);
});
test("timeout is unknown and is not retried", async () => {
  const run = vi.fn(() => new Promise<string>(() => {})), c = make({ run });
  for (let i = 0; i < 2; i++) expect(await execute(c)).toEqual({ ok: false, error: "outcome_unknown" });
  expect(run).toHaveBeenCalledTimes(1);
});
test("changed arguments and denied calls fail", async () => {
  const c = make(); await execute(c);
  expect(await execute({ ...c, args: "delete:db" })).toEqual({ ok: false, error: "mismatch" });
  expect(await execute(make({ allowed: false }))).toEqual({ ok: false, error: "forbidden" });
});
test("retries only when nothing was applied, at most 3 times", async () => {
  const run = vi.fn(async (): Promise<string> => { throw new NotApplied(); });
  await execute(make({ run, timeoutMs: 1000 }));
  expect(run).toHaveBeenCalledTimes(3);
});
test("reconcile recovers a receipt without running again", async () => {
  const run = vi.fn(async (): Promise<string> => { throw new Error("reset"); }), c = make({ run });
  await execute(c);
  expect(await reconcile(c, async () => "r9")).toEqual({ ok: true, receipt: "r9", replayed: true });
  expect(run).toHaveBeenCalledTimes(1);
});
