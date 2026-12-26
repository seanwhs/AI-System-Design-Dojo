import { expect, test } from "vitest";
import { CAPSTONES } from "@/data/capstones";
import { ids } from "./domain-graph";
test("seven capstones, each spanning at least three real domains", () => {
  expect(Object.keys(CAPSTONES)).toHaveLength(7);
  for (const c of Object.values(CAPSTONES)) { expect(c.domains.length).toBeGreaterThanOrEqual(3); c.domains.forEach((d) => expect(ids).toContain(d)); }
});
