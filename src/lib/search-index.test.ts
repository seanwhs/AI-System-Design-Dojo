import { describe, expect, it } from "vitest";
import { buildSearchIndex, searchEntries } from "./search-index";

describe("whole-corpus search", () => {
  const index = buildSearchIndex();
  it("indexes every section of the learning academy", () => {
    expect(index.length).toBeGreaterThan(400);
    for (const e of index) {
      expect(e.t.length).toBeGreaterThan(0);
      expect(e.href.startsWith("/")).toBe(true);
      expect(e.where.length).toBeGreaterThan(0);
    }
  });
  it("ranks exact title matches first", () => {
    const hits = searchEntries(index, "idempotency");
    expect(hits.length).toBeGreaterThan(3);
    expect(hits[0]!.t.toLowerCase()).toContain("idempotency");
  });
  it("covers foundations, halls, ADRs, drills, capstones, calculators and internals", () => {
    const where = new Set(index.map((e) => e.where));
    expect(where.has("Foundations")).toBe(true);
    expect([...where].some((w) => w.startsWith("Hall"))).toBe(true);
    expect(where.has("Decision record")).toBe(true);
    expect(where.has("Incident drill")).toBe(true);
    expect(where.has("Capstone")).toBe(true);
    expect(where.has("Calculator")).toBe(true);
    expect(where.has("Data internals")).toBe(true);
    expect(where.has("Glossary")).toBe(true);
  });
  it("returns nothing for gibberish and handles multi-word AND queries", () => {
    expect(searchEntries(index, "zzzqqq")).toEqual([]);
    const multi = searchEntries(index, "recall threshold");
    expect(multi.length).toBeGreaterThan(0);
  });
});
