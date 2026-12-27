import { expect, test } from "vitest";
import { agents, hosting } from "./arena";
test("hosting costs cross at break-even", () => expect(hosting(2_000_000, 5, 8000, 1)).toEqual({ hosted: 10000, self: 10000 }));
test("splitting helps long tasks and hurts short ones", () => {
  const long = agents(16, 2000, 1000, 4, 3000), short = agents(2, 2000, 1000, 2, 3000);
  expect(long.multi).toBeLessThan(long.single);
  expect(short.multi).toBeGreaterThan(short.single);
});
