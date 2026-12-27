export interface Window { bad: number; total: number }
/** 1 means the error budget is used exactly over the SLO period. */
export const burnRate = (w: Window, slo: number) => (w.total ? w.bad / w.total / (1 - slo) : 0);
/** Page only when both the long and the recent short window burn fast. */
export const shouldPage = (long: Window, short: Window, slo: number, threshold = 14.4) =>
  burnRate(long, slo) > threshold && burnRate(short, slo) > threshold;
const SAFE = ["traceId", "tenantId", "model", "promptVersion", "inputTokens", "outputTokens", "latencyMs", "outcome"] as const;
/** Allow-list, so new sensitive fields are dropped by default. */
export const telemetry = (event: Record<string, unknown>) =>
  Object.fromEntries(SAFE.filter((k) => k in event).map((k) => [k, event[k]]));
/** Actions the model claims that have no receipt, and receipts it did not report. */
export function auditClaims(claimed: string[], receipts: string[]) {
  const c = new Set(claimed), r = new Set(receipts);
  return { unproven: [...c].filter((x) => !r.has(x)), unreported: [...r].filter((x) => !c.has(x)) };
}
