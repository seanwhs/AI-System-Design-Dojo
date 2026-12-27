import { expect, test } from "vitest";
import { Scheduler } from "./scheduler";
const job = (id: string, maxNew: number) => ({ id, prompt: 10, maxNew });
test("a waiting job joins as soon as blocks free up", () => {
  const s = new Scheduler(4, 16, 10);
  s.submit(job("short", 1)); s.submit(job("long", 30)); s.submit(job("next", 2));
  expect(s.step()).toEqual({ batch: ["short", "long"], finished: ["short"] });
  expect(s.step().batch).toEqual(["long", "next"]);
});
test("admission control and cancel", () => {
  const s = new Scheduler(2, 16, 1);
  expect(s.submit(job("huge", 100))).toBe("too_large");
  expect(s.submit(job("a", 2))).toBe("queued");
  expect(s.submit(job("b", 2))).toBe("overloaded");
  s.step(); s.cancel("a");
  expect(s.free).toBe(2);
});
