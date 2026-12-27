export class Breaker {
  private failures = 0;
  private openedAt: number | null = null;
  private probing = false;
  constructor(private limit = 3, private coolMs = 30000, private now = Date.now) {}
  /** Closed: allow. Open: block. After cooling: allow one probe. */
  allow(): boolean {
    if (this.openedAt === null) return true;
    if (this.probing || this.now() - this.openedAt < this.coolMs) return false;
    return (this.probing = true);
  }
  /** Give back a probe without judging the provider. */
  release() { this.probing = false; }
  report(ok: boolean) {
    this.probing = false;
    if (ok) { this.failures = 0; this.openedAt = null; }
    else if (++this.failures >= this.limit) this.openedAt = this.now();
  }
}
export type Intent = "billing" | "technical" | "human";
export interface Provider { id: string; breaker: Breaker; call(text: string, signal: AbortSignal): Promise<string> }
export function parseIntent(raw: string): Intent | null {
  try {
    const v = (JSON.parse(raw) as { intent?: unknown } | null)?.intent;
    return v === "billing" || v === "technical" || v === "human" ? v : null;
  } catch { return null; }
}
/** Read-only classification, so trying the next provider is safe. */
export async function classify(text: string, providers: Provider[], attemptMs = 1500, deadlineMs = 2500): Promise<{ intent: Intent; via: string }> {
  const end = Date.now() + deadlineMs;
  for (const p of providers) {
    const left = end - Date.now();
    if (left <= 0) break;
    if (!p.breaker.allow()) continue;
    const signal = AbortSignal.timeout(Math.min(attemptMs, left));
    try {
      const raw = await Promise.race([p.call(text, signal), new Promise<never>((_, no) =>
        signal.addEventListener("abort", () => no(signal.reason), { once: true }))]);
      const intent = parseIntent(raw);
      p.breaker.report(intent !== null);
      if (intent) return { intent, via: p.id };
    } catch {
      // A timeout caused by a shortened budget is not evidence against the provider.
      if (signal.aborted && left < attemptMs) p.breaker.release();
      else p.breaker.report(false);
    }
  }
  return { intent: "human", via: "fallback" };
}
