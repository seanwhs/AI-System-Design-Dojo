import { execute, type Store } from "./idempotency";
export type Action = { tool: string; args: string } | { answer: string };
export interface State { runId: string; step: number; costUsd: number; seen: string[]; observations: string[]; pending?: Action }
export interface Tool { destructive: boolean; run(key: string, signal: AbortSignal): Promise<string> }
export interface Deps {
  tenant: string; maxSteps: number; maxCostUsd: number; timeoutMs: number;
  tools: ReadonlyMap<string, Tool>; store: Store;
  plan(observations: readonly string[], signal: AbortSignal): Promise<{ action: Action; costUsd: number }>;
  /** Deterministic policy. tainted is true once any tool output is in context. */
  authorize(tool: string, args: string, tainted: boolean): "allow" | "approve" | "deny";
  approve(tool: string, args: string): Promise<boolean>;
  checkpoint(state: State): Promise<void>;
}
export type Outcome = { status: "done"; answer: string } | { status: "stopped"; reason: "steps" | "cost" | "repeat" | "unknown_tool" | "rejected" | "denied" | "plan_failed" | "tool_failed" };
const stop = (reason: Extract<Outcome, { status: "stopped" }>["reason"]): Outcome => ({ status: "stopped", reason });
export async function runAgent(s: State, d: Deps): Promise<Outcome> {
  while (s.step < d.maxSteps) {
    if (!s.pending) {
      if (s.costUsd >= d.maxCostUsd) return stop("cost");
      const signal = AbortSignal.timeout(d.timeoutMs);
      try {
        const p = await Promise.race([d.plan(s.observations, signal), new Promise<never>((_, no) =>
          signal.addEventListener("abort", () => no(signal.reason), { once: true }))]);
        s.pending = p.action;
        s.costUsd += p.costUsd;
      } catch { return stop("plan_failed"); }
      await d.checkpoint(s); // persist the decision before acting on it
    }
    const a = s.pending;
    if ("answer" in a) return { status: "done", answer: a.answer };
    const tool = d.tools.get(a.tool);
    if (!tool) return stop("unknown_tool");
    const signature = JSON.stringify([a.tool, a.args]);
    if (s.seen.includes(signature)) return stop("repeat");
    const decision = d.authorize(a.tool, a.args, s.observations.length > 0);
    if (decision === "deny") return stop("denied");
    if ((tool.destructive || decision === "approve") && !(await d.approve(a.tool, a.args))) return stop("rejected");
    const r = await execute({ tenant: d.tenant, key: `${s.runId}:${s.step}`, args: signature, allowed: true,
      timeoutMs: d.timeoutMs, store: d.store, run: tool.run, log: () => {} });
    if (!r.ok) return stop("tool_failed");
    s.seen.push(signature); s.observations.push(r.receipt); s.step++; delete s.pending;
    await d.checkpoint(s);
  }
  return stop("steps");
}
