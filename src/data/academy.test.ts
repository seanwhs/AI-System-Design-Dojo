import { describe, expect, it } from "vitest";
import { FOUNDATIONS, FOUNDATION_TERMS } from "./foundations";
import { QUIZ, QUIZ_TOPICS } from "./quiz";
import { MODULE_META, moduleOrder, MODULE_LONG } from "./meta";
import { CASES, CASE_IDS, CASE_META } from "@/lib/case-registry";

describe("foundations course", () => {
  it("has nine units with unique ids and belt tags", () => {
    expect(FOUNDATIONS).toHaveLength(9);
    const ids = new Set(FOUNDATIONS.map((u) => u.id));
    expect(ids.size).toBe(9);
    for (const u of FOUNDATIONS) expect(["White belt", "Yellow belt", "Green belt"]).toContain(u.tag);
  });
  it("supplies the academy glossary terms", () => {
    expect(FOUNDATION_TERMS.length).toBeGreaterThanOrEqual(15);
    for (const t of FOUNDATION_TERMS) expect(t.plain.length).toBeGreaterThan(20);
  });
});

describe("foundations quiz bank", () => {
  it("has 22 items across six topics", () => {
    expect(QUIZ).toHaveLength(22);
    expect(Object.keys(QUIZ_TOPICS)).toHaveLength(6);
  });
  it("every item is well-formed: 4 options, answer in range, rationale present", () => {
    for (const q of QUIZ) {
      expect(q.options).toHaveLength(4);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(4);
      expect(q.rationale.length).toBeGreaterThan(20);
      expect(Object.keys(QUIZ_TOPICS)).toContain(q.topic);
    }
  });
  it("every topic carries at least one item", () => {
    for (const topic of Object.keys(QUIZ_TOPICS)) {
      expect(QUIZ.filter((q) => q.topic === topic).length).toBeGreaterThan(0);
    }
  });
});

describe("module metadata", () => {
  it("covers exactly the nine halls in canonical order", () => {
    expect(moduleOrder).toHaveLength(9);
    for (const id of moduleOrder) {
      expect(MODULE_META[id]).toBeTruthy();
      expect(MODULE_LONG[id]).toBeTruthy();
    }
  });
  it("gives every hall an icon, subtitle and palette hue", () => {
    for (const id of moduleOrder) {
      const m = MODULE_META[id]!;
      expect(m.icon.length).toBeGreaterThan(0);
      expect(m.subtitle.length).toBeGreaterThan(10);
      expect(["iris", "jade", "amber", "coral", "blue"]).toContain(m.hue);
    }
  });
});

describe("incident drill registry", () => {
  it("registers five drills with eight scored decisions each", () => {
    expect(CASE_IDS).toHaveLength(5);
    for (const id of CASE_IDS) {
      const c = CASES[id]!;
      expect(c.steps).toHaveLength(8);
      expect(c.postmortem.length).toBeGreaterThanOrEqual(4);
      expect(c.diagrams.length).toBeGreaterThanOrEqual(1);
    }
  });
  it("keeps drill steps well-formed and meta in sync", () => {
    for (const id of CASE_IDS) {
      const c = CASES[id]!;
      const meta = CASE_META[id]!;
      expect(meta.title).toBeTruthy();
      for (const [q, opts, best] of c.steps) {
        expect(q.length).toBeGreaterThan(5);
        expect(best).toBeGreaterThanOrEqual(0);
        expect(best).toBeLessThan(opts.length);
      }
      expect(c.hall).toBeTruthy();
      expect(moduleOrder).toContain(c.hall as never);
    }
  });
});
