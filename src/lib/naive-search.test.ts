import { expect, test } from "vitest";
import { naiveNearest } from "./naive-search";
test("a changed vector space returns the wrong document without an error", () => {
  const index = [{ id: "refunds", vector: [1, 0] }, { id: "shipping", vector: [0, 1] }];
  expect(naiveNearest([1, 0], index)).toBe("refunds");
  // Toy model upgrade: same meaning, axes swapped.
  expect(naiveNearest([0, 1], index)).toBe("shipping");
});
