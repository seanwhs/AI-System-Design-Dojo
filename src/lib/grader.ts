/** Each list is levels 1 to 5, in order. */
export const RUBRIC: Record<string, string[]> = {
  "Correctness": ["Success is defined", "Outputs are validated", "A golden set exists", "Releases are gated on it", "Production samples feed it"],
  "Scalability": ["Expected load is stated", "Bottleneck is identified", "Capacity is calculated", "Load is tested", "Overload is shed and tested"],
  "Reliability": ["Dependencies are listed", "Calls have timeouts", "Retries are bounded", "A fallback exists", "Failure is injected and tested"],
  "Security": ["Threats are listed", "Authorization is in code", "Least privilege per caller", "Attacks are tested", "Access and denials are audited"],
  "Cost efficiency": ["Cost is estimated", "Spend is measured", "Spend is attributed per tenant", "Hard limits exist", "Cost per successful task drives decisions"],
  "Observability": ["Errors are logged", "Requests are traced", "Versions are on traces", "SLOs and alerts exist", "Alerts are exercised"],
  "Maintainability": ["An owner is named", "Automated tests exist", "Config is versioned", "Rollback is documented", "Rollback is rehearsed"],
  "Determinism": ["Rule-solvable parts are identified", "Those parts are code", "Loops have hard limits", "Model and prompt versions are pinned", "Runs can be replayed"],
  "Failure recovery": ["Failure modes are listed", "Manual recovery is documented", "Writes are idempotent", "Unknown outcomes are reconciled", "Recovery is drilled"],
  "Silent failure resilience": ["Some detection exists, even model self-reports", "Outputs get basic validation", "Independent consistency checks run", "Independent signals raise alerts", "Detection leads to containment and recovery"],
  "Operational readiness": ["On-call owner exists", "Runbook exists", "Staged rollout is used", "A kill switch is tested", "Incidents feed back into tests"],
  "Trade-off justification": ["Choice is stated", "An alternative is named", "Constraints decide between them", "Rejection is backed by numbers", "A revisit trigger is defined"],
};
/** Score counts consecutive levels met: a gap caps the score however much sits above it. */
export function grade(dimension: string, met: ReadonlySet<number>) {
  const levels = RUBRIC[dimension] ?? [];
  let score = 0;
  while (score < levels.length && met.has(score)) score++;
  return { score, next: levels[score] ?? null, ignored: [...met].filter((i) => i > score).length };
}
