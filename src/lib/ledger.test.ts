import { expect, test } from "vitest";
import { attribute, type Usage } from "./ledger";
const e = (eventId: string, taskId: string, succeeded = false): Usage => ({ eventId, tenant: "a", taskId, step: "model", costMicroUsd: 100, succeeded });
test("failures and retries raise cost per success, duplicates do not", () => {
  const events = [e("1", "t1"), e("2", "t1", true), e("2", "t1", true), e("3", "t2")];
  expect(attribute(events).get("a")).toEqual({ cost: 300, tasks: 2, perSuccess: 300 });
});
test("no success gives no ratio, bad cost throws", () => {
  expect(attribute([e("1", "t")]).get("a")?.perSuccess).toBeNull();
  expect(() => attribute([{ ...e("1", "t"), costMicroUsd: -1 }])).toThrow();
});
