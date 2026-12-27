import { expect, test } from "vitest";
import { reconcile, type Fact, type Source } from "./memory";
const f = (value: string, source: Source, turn: number): Fact => ({ key: "plan", value, source, turn });
const now = (facts: Fact[]) => reconcile(facts).current[0]?.value;
test("a user correction replaces the earlier claim", () => expect(now([f("pro", "user", 1), f("free", "user", 9)])).toBe("free"));
test("a later summary cannot override the user", () => expect(now([f("free", "user", 9), f("pro", "model_summary", 40)])).toBe("free"));
test("a dispute with a record is flagged", () => {
  const r = reconcile([f("free", "system_record", 1), f("pro", "user", 5)]);
  expect(r.current[0]?.value).toBe("free");
  expect(r.conflicts).toEqual(["plan"]);
});
