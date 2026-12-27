export interface Usage { eventId: string; tenant: string; taskId: string; step: string; costMicroUsd: number; succeeded?: boolean }
/** Integer micro-dollars avoid float drift. Redelivered events count once. Retries need new event ids. */
export function attribute(events: Usage[]) {
  const seen = new Set<string>();
  const tenants = new Map<string, { cost: number; tasks: Set<string>; ok: Set<string> }>();
  for (const e of events) {
    if (seen.has(e.eventId)) continue;
    if (!Number.isInteger(e.costMicroUsd) || e.costMicroUsd < 0) throw new Error(`bad cost in ${e.eventId}`);
    seen.add(e.eventId);
    const t = tenants.get(e.tenant) ?? { cost: 0, tasks: new Set<string>(), ok: new Set<string>() };
    t.cost += e.costMicroUsd; t.tasks.add(e.taskId);
    if (e.succeeded) t.ok.add(e.taskId);
    tenants.set(e.tenant, t);
  }
  return new Map([...tenants].map(([id, t]) => [id, { cost: t.cost, tasks: t.tasks.size, perSuccess: t.ok.size ? t.cost / t.ok.size : null }]));
}
