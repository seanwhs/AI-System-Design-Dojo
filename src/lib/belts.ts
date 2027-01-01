/** Belt progression for the learning curriculum. XP thresholds mirror the curriculum:
 *  foundations → labs → halls → drills → capstones/mastery. */
export interface Belt {
  name: string;
  hue: string;
  min: number;
  desc: string;
  route: string;
}

export const BELTS: Belt[] = [
  { name: "White Belt", hue: "var(--belt1)", min: 0, desc: "Foundations — what AI literacy is, rules vs learning, the SEAME strands", route: "/foundations/" },
  { name: "Yellow Belt", hue: "var(--belt2)", min: 90, desc: "Engines & models — the stack, k-NN intuition, rule engines", route: "/foundations/" },
  { name: "Green Belt", hue: "var(--belt3)", min: 200, desc: "Data, bias & evaluation — skew, confusion matrices, the accuracy trap", route: "/labs/" },
  { name: "Blue Belt", hue: "var(--belt4)", min: 350, desc: "Production systems — retrieval, agents, inference, security, economics", route: "/halls/" },
  { name: "Brown Belt", hue: "var(--belt5)", min: 520, desc: "Reliability & operations — control plane, idempotency, observability, drills", route: "/drills/" },
  { name: "Black Belt", hue: "var(--belt6)", min: 700, desc: "Mastery — capstones, ADRs, the trade-off arena and the grading hall", route: "/capstones/" },
];

export function beltFor(xp: number): number {
  let b = 0;
  BELTS.forEach((x, i) => { if (xp >= x.min) b = i; });
  return b;
}

export function nextBeltGap(xp: number): number | null {
  const i = beltFor(xp);
  const nxt = BELTS[i + 1];
  return i >= BELTS.length - 1 || !nxt ? null : nxt.min - xp;
}

export function beltProgress(xp: number): number {
  const i = beltFor(xp);
  if (i >= BELTS.length - 1) return 1;
  const lo = BELTS[i]?.min ?? 0, hi = BELTS[i + 1]?.min ?? BELTS[i]?.min ?? 0;
  if (hi <= lo) return 1;
  return Math.min(1, Math.max(0, (xp - lo) / (hi - lo)));
}
