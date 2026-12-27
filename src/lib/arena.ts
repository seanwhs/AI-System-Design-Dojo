/** Monthly cost of each option. Self-hosted assumes the fixed capacity can serve the volume. */
export const hosting = (requests: number, apiPer1k: number, fixed: number, ownPer1k: number) =>
  ({ hosted: requests / 1000 * apiPer1k, self: fixed + requests / 1000 * ownPer1k });
export const loopTokens = (steps: number, base: number, growth: number) => steps * base + growth * steps * (steps - 1) / 2;
/** Workers split the steps evenly and keep separate histories. handoff is the extra supervisor tokens per worker. */
export function agents(steps: number, base: number, growth: number, workers: number, handoff: number) {
  const each = Math.floor(steps / workers), extra = steps % workers;
  let multi = workers * handoff;
  for (let i = 0; i < workers; i++) multi += loopTokens(each + (i < extra ? 1 : 0), base, growth);
  return { single: loopTokens(steps, base, growth), multi };
}
