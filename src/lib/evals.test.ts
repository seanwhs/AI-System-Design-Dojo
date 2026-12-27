import { expect, test } from "vitest";
import { gate, kappa, type Case } from "./evals";
const cases = (broken: number, critical = false): Case[] => Array.from({ length: 100 }, (_, i) => ({ id: `${i}`, critical: critical && i === 0, baseline: true, candidate: i >= broken }));
test("gate", () => {
  expect(gate(cases(2)).pass).toBe(true);
  expect(gate(cases(3)).reason).toBe("pass_rate_drop");
  expect(gate(cases(1, true)).reason).toBe("critical_failure");
  expect(gate([]).reason).toBe("too_few_cases");
});
test("a judge that always passes has no skill despite high agreement", () => {
  const pairs: [boolean, boolean][] = Array.from({ length: 10 }, (_, i) => [i < 9, true]);
  expect(kappa(pairs)).toBeCloseTo(0);
});
