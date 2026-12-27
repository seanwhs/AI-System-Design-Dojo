import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { UI_PRIMITIVES } from "./ui-registry";
test("registry matches installed components", () => {
  expect(readdirSync("src/components/ui").filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4)).sort()).toEqual([...UI_PRIMITIVES].sort());
});
