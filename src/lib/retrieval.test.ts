import { expect, test } from "vitest";
import { hybrid, recallAtK, rrf } from "./retrieval";
const c = (id: string, tenant = "a", embeddingVersion = "v2") => ({ id, tenant, embeddingVersion });
test("agreement between rankers wins", () => expect(rrf([["x", "y"], ["y", "z"]])[0]).toBe("y"));
test("other tenants never appear", () => expect(hybrid("a", "v2", [c("1"), c("2", "b")], [c("3", "b")], 5)).toEqual({ ok: true, ids: ["1"] }));
test("old vectors are rejected", () => expect(hybrid("a", "v2", [c("1", "a", "v1")], [], 5)).toEqual({ ok: false, error: "version_mismatch" }));
test("recall at k", () => { expect(recallAtK(["1", "2"], ["2", "9"], 2)).toBe(0.5); expect(() => recallAtK([], [], 1)).toThrow(); });
