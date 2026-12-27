import { expect, test, vi } from "vitest";
import { runAgent, type Action, type Deps, type State } from "./agent";
import { MemoryStore } from "./idempotency";
const state = (): State => ({ runId: "r", step: 0, costUsd: 0, seen: [], observations: [] });
const deps = (next: (n: number) => Action, o: Partial<Deps> = {}) => {
  const run = vi.fn(async () => "ok");
  const d: Deps = { tenant: "t", maxSteps: 3, maxCostUsd: 1, timeoutMs: 50, store: new MemoryStore(),
    tools: new Map([["read", { destructive: false, run }], ["wipe", { destructive: true, run }]]),
    plan: async (obs) => ({ action: next(obs.length), costUsd: 0.1 }), approve: async () => false, authorize: () => "allow", checkpoint: async () => {}, ...o };
  return { d, run };
};
test("step and cost caps", async () => {
  const distinct = (n: number): Action => ({ tool: "read", args: `${n}` });
  expect(await runAgent(state(), deps(distinct).d)).toEqual({ status: "stopped", reason: "steps" });
  expect(await runAgent(state(), deps(distinct, { maxCostUsd: 0.1 }).d)).toEqual({ status: "stopped", reason: "cost" });
});
test("a repeated call stops the loop", async () => {
  const { d, run } = deps(() => ({ tool: "read", args: "a" }));
  expect(await runAgent(state(), d)).toEqual({ status: "stopped", reason: "repeat" });
  expect(run).toHaveBeenCalledTimes(1);
});
test("destructive tool needs approval", async () => {
  const { d, run } = deps(() => ({ tool: "wipe", args: "db" }));
  expect(await runAgent(state(), d)).toEqual({ status: "stopped", reason: "rejected" });
  expect(run).not.toHaveBeenCalled();
});
test("resume after a lost checkpoint does not repeat the effect", async () => {
  let saves = 0;
  const { d, run } = deps((n) => (n ? { answer: "done" } : { tool: "read", args: "a" }), {
    checkpoint: async () => { if (++saves === 2) throw new Error("crash"); } });
  let saved = "";
  const original = d.checkpoint;
  d.checkpoint = async (s) => { await original(s); saved = JSON.stringify(s); };
  await expect(runAgent(state(), d)).rejects.toThrow("crash");
  expect(await runAgent(JSON.parse(saved) as State, d)).toEqual({ status: "done", answer: "done" });
  expect(run).toHaveBeenCalledTimes(1);
});
test("policy denial blocks the tool", async () => {
  const { d, run } = deps(() => ({ tool: "read", args: "a" }), { authorize: () => "deny" });
  expect(await runAgent(state(), d)).toEqual({ status: "stopped", reason: "denied" });
  expect(run).not.toHaveBeenCalled();
});
