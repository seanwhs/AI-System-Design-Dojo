import { expect, test, vi } from "vitest";
import { Breaker, classify } from "./router";
const provider = (id: string, out: string, breaker = new Breaker()) => ({ id, breaker, call: vi.fn(async () => out) });
test("invalid output falls through", async () => {
  expect(await classify("x", [provider("a", "sure!"), provider("b", '{"intent":"billing"}')])).toEqual({ intent: "billing", via: "b" });
});
test("all failed means a human", async () => expect(await classify("x", [provider("a", "null")])).toEqual({ intent: "human", via: "fallback" }));
test("a hung provider times out", async () => {
  const hung = { id: "h", breaker: new Breaker(), call: () => new Promise<string>(() => {}) };
  expect((await classify("x", [hung], 10)).via).toBe("fallback");
});
test("breaker opens, then allows one probe", () => {
  let t = 0; const b = new Breaker(2, 100, () => t);
  b.report(false); b.report(false);
  expect(b.allow()).toBe(false);
  t = 100;
  expect([b.allow(), b.allow()]).toEqual([true, false]);
  b.report(true);
  expect(b.allow()).toBe(true);
});
test("one deadline covers all attempts and a truncated one is not blamed", async () => {
  const hang = () => new Promise<string>(() => {});
  const second = new Breaker(1);
  const started = Date.now();
  await classify("x", [{ id: "a", breaker: new Breaker(), call: hang }, { id: "b", breaker: second, call: hang }], 60, 80);
  expect(Date.now() - started).toBeLessThan(115);
  expect(second.allow()).toBe(true);
});
