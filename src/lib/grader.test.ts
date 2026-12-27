import { expect, test } from "vitest";
import { grade, RUBRIC } from "./grader";
test("twelve dimensions with five levels", () => { expect(Object.keys(RUBRIC)).toHaveLength(12); Object.values(RUBRIC).forEach((l) => expect(l).toHaveLength(5)); });
test("a gap caps the score", () => {
  expect(grade("Security", new Set([0, 2, 3]))).toEqual({ score: 1, next: "Authorization is in code", ignored: 2 });
  expect(grade("Security", new Set([0, 1, 2, 3, 4]))).toEqual({ score: 5, next: null, ignored: 0 });
  expect(grade("Security", new Set()).score).toBe(0);
});
