import { expect, test } from "vitest";
import { INDEX, search, TITLES } from "./search";
test("every module is indexed", () => expect(new Set(INDEX.map((e) => e.module)).size).toBe(Object.keys(TITLES).length));
test("finds terms and ignores empty queries", () => {
  expect(search("denial of wallet").map((e) => e.module)).toContain("economics");
  expect(search("  ")).toEqual([]);
  expect(search("zzzz")).toEqual([]);
});
