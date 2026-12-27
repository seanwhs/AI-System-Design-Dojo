import { expect, test } from "vitest";
import { ids, prerequisites } from "./domain-graph";
import { kvCache } from "./kv-cache";
test("graph is acyclic and resolvable", () => ids.forEach((i) => expect(() => prerequisites(i)).not.toThrow()));
test("cycles and unknown ids fail", () => {
  expect(() => prerequisites("a", { a: ["b"], b: ["a"] })).toThrow("Cycle");
  expect(() => prerequisites("a", { a: ["x"] })).toThrow("Unknown");
});
test("kv-cache size and validation", () => {
  const i = { layers: 32, kvHeads: 8, headDim: 128, bytes: 2, tokens: 1000, sequences: 1 };
  expect(kvCache(i)).toEqual({ ok: true, perToken: 131072, total: 131072000 });
  expect(kvCache({ ...i, tokens: 0 }).ok).toBe(false);
});
