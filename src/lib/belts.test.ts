import { describe, expect, it } from "vitest";
import { BELTS, beltFor, nextBeltGap, beltProgress } from "./belts";

describe("belts", () => {
  it("orders six belts with ascending XP thresholds", () => {
    expect(BELTS).toHaveLength(6);
    for (let i = 1; i < BELTS.length; i++) expect(BELTS[i]!.min).toBeGreaterThan(BELTS[i - 1]!.min);
    expect(BELTS[0]!.min).toBe(0);
  });
  it("assigns the lowest belt at 0 XP and black belt at 700+", () => {
    expect(beltFor(0)).toBe(0);
    expect(beltFor(89)).toBe(0);
    expect(beltFor(90)).toBe(1);
    expect(beltFor(200)).toBe(2);
    expect(beltFor(350)).toBe(3);
    expect(beltFor(520)).toBe(4);
    expect(beltFor(700)).toBe(5);
    expect(beltFor(9999)).toBe(5);
  });
  it("computes the gap to the next belt and null at mastery", () => {
    expect(nextBeltGap(0)).toBe(90);
    expect(nextBeltGap(600)).toBe(100);
    expect(nextBeltGap(700)).toBeNull();
    expect(nextBeltGap(1000)).toBeNull();
  });
  it("keeps belt progress within 0..1", () => {
    expect(beltProgress(0)).toBe(0);
    expect(beltProgress(700)).toBe(1);
    const mid = beltProgress(45);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
  });
  it("gives every belt a route that starts with a slash", () => {
    for (const b of BELTS) expect(b.route.startsWith("/")).toBe(true);
  });
});
