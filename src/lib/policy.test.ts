import { expect, test } from "vitest";
import { authorize, safeUrl } from "./policy";
const p = { tenant: "a", scopes: new Set(["ticket.update"]) };
const r = { tool: "ticket.update", resourceTenant: "a", write: true, tainted: false };
test("tenant and scope are enforced", () => {
  expect(authorize(p, r)).toBe("allow");
  expect(authorize(p, { ...r, resourceTenant: "b" })).toBe("deny");
  expect(authorize(p, { ...r, tool: "user.delete" })).toBe("deny");
});
test("a write after untrusted content needs approval", () => expect(authorize(p, { ...r, tainted: true })).toBe("approve"));
test("egress is limited to listed hosts", () => {
  const hosts = new Set(["docs.example.com"]);
  expect(safeUrl("https://docs.example.com/a", hosts)).toBe(true);
  for (const bad of ["https://evil.test/?d=secret", "https://docs.example.com@evil.test/", "javascript:alert(1)", "nonsense"]) expect(safeUrl(bad, hosts)).toBe(false);
});
