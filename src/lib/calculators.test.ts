import { expect, test } from "vitest";
import { CALCS, validate, type Values } from "./calculators";
const calc = (id: string) => CALCS[id]!;
const defaults = (id: string): Values => Object.fromEntries(calc(id).fields.map(([k, , d]) => [k, d]));
test("known results", () => {
  expect(calc("token-cost").run(defaults("token-cost")).total).toBeCloseTo(500);
  expect(calc("monthly-cost").run(defaults("monthly-cost")).total).toBeCloseTo(1220);
  expect(calc("agent-amplification").run(defaults("agent-amplification")).steps[0]?.[1]).toBe(44000);
});
test("invalid input is rejected", () => {
  expect(validate(calc("token-cost"), { ...defaults("token-cost"), cached: 101 })).toMatch("100");
  expect(validate(calc("agent-amplification"), { ...defaults("agent-amplification"), success: 0 })).toMatch("above 0");
});
test("capacity, latency and economics results", () => {
  const expected: Record<string, number> = { "gpu-capacity": 4, concurrency: 40, "latency-budget": 350, "rag-cost": 450.3, "break-even": 2000000, "unit-economics": 300 };
  for (const [id, total] of Object.entries(expected)) expect(calc(id).run(defaults(id)).total, id).toBeCloseTo(total);
});
test("impossible cases are rejected", () => {
  expect(validate(calc("break-even"), { ...defaults("break-even"), api: 1 })).toMatch("No break-even");
  expect(validate(calc("gpu-capacity"), { ...defaults("gpu-capacity"), tps: 0 })).toMatch("above 0");
});
