import { expect, test } from "vitest";
import { naiveRemediate } from "./naive-agent";
test("lost responses repeat the destructive effect", async () => {
  let effects = 0;
  await naiveRemediate(async () => { if (++effects < 4) throw new Error("timeout"); return "ok"; }, () => true);
  expect(effects).toBe(4);
});
