export interface Case { id: string; critical: boolean; baseline: boolean; candidate: boolean }
export function gate(cases: Case[], minCases = 100, maxDrop = 0.02) {
  const critical = cases.filter((c) => c.critical && !c.candidate).map((c) => c.id);
  const regressed = cases.filter((c) => c.baseline && !c.candidate).map((c) => c.id);
  const fixed = cases.filter((c) => !c.baseline && c.candidate).length;
  const drop = cases.length ? (regressed.length - fixed) / cases.length : 0;
  const reason = cases.length < minCases ? "too_few_cases" : critical.length ? "critical_failure" : drop > maxDrop + 1e-9 ? "pass_rate_drop" : null;
  return { pass: reason === null, reason, critical, regressed, fixed };
}
/** Cohen's kappa for pass/fail labels. null when chance agreement makes it undefined. */
export function kappa(pairs: [human: boolean, judge: boolean][]): number | null {
  const n = pairs.length;
  if (!n) return null;
  const agree = pairs.filter(([h, j]) => h === j).length / n;
  const h = pairs.filter(([x]) => x).length / n, j = pairs.filter(([, x]) => x).length / n;
  const chance = h * j + (1 - h) * (1 - j);
  return chance === 1 ? null : (agree - chance) / (1 - chance);
}
