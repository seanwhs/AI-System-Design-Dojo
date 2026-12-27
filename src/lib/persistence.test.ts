import { expect, test } from "vitest";
import { KEY, parse, record } from "./persistence";
const mem = (init?: string) => { let v = init ?? null; return { getItem: () => v, setItem: (_: string, x: string) => { v = x; } }; };
test("keeps the best score and counts attempts", () => {
  const s = mem(); record(s, "retry", 6); record(s, "retry", 3);
  expect(parse(s.getItem())).toMatchObject({ data: { drills: { retry: { best: 6, attempts: 2 } } } });
});
test("does not overwrite corrupt or newer data", () => {
  for (const raw of ["{", '{"schemaVersion":2}']) { const s = mem(raw); expect(record(s, "retry", 1)).toBe(false); expect(s.getItem()).toBe(raw); }
});
test("quota errors are reported", () => {
  expect(record({ getItem: () => null, setItem: () => { throw new Error("quota"); } }, KEY, 1)).toBe(false);
});
