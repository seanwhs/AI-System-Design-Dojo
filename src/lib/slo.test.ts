import { expect, test } from "vitest";
import { auditClaims, burnRate, shouldPage, telemetry } from "./slo";
const bad = { bad: 20, total: 1000 }, fine = { bad: 0, total: 1000 };
test("burn rate and paging", () => {
  expect(burnRate(bad, 0.999)).toBeCloseTo(20);
  expect(shouldPage(bad, bad, 0.999)).toBe(true);
  expect(shouldPage(bad, fine, 0.999)).toBe(false);
});
test("prompts are not logged", () => expect(telemetry({ traceId: "1", prompt: "secret" })).toEqual({ traceId: "1" }));
test("a claimed action without a receipt is caught", () => expect(auditClaims(["refund:1"], [])).toEqual({ unproven: ["refund:1"], unreported: [] }));
