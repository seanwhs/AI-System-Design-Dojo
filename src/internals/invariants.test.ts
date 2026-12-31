import { describe, expect, it } from "vitest";
import { CATALOG, catalogCourse } from "./catalog";
import { allTracks, TRACK_IDS } from "./tracks";
import { validateScene, validateLessonProgression } from "./sceneValidate";
import type { Beat } from "./types";

const BEATS: readonly Beat[] = ["problem", "technique", "insight", "case", "recap"];

describe("data internals catalog", () => {
  it("ships twelve lessons across three tracks and three courses", () => {
    expect(CATALOG).toHaveLength(12);
    expect(TRACK_IDS).toHaveLength(3);
    const courses = new Set(CATALOG.map((l) => l.courseId));
    expect(courses.size).toBe(3);
    for (const entry of CATALOG) expect(catalogCourse(entry.courseId)).toBeTruthy();
  });
});

describe("scene engine invariants", () => {
  it("every scene passes structural validation (I1/I2/I3/I5)", async () => {
    const tracks = await allTracks();
    let scenes = 0;
    for (const track of tracks) {
      for (const course of track.courses) {
        for (const chapter of course.chapters) {
          for (const lesson of chapter.lessons) {
            for (const step of lesson.steps) {
              const errs = validateScene(step.scene);
              expect(errs, `${lesson.id}/${step.id}: ${errs.join("; ")}`).toEqual([]);
              scenes++;
            }
          }
        }
      }
    }
    expect(scenes).toBeGreaterThanOrEqual(90);
  });

  it("node ids form a superset chain across steps (I6)", async () => {
    const tracks = await allTracks();
    for (const track of tracks) {
      for (const course of track.courses) {
        for (const chapter of course.chapters) {
          for (const lesson of chapter.lessons) {
            const errs = validateLessonProgression(lesson.steps);
            expect(errs, `${lesson.id}: ${errs.join("; ")}`).toEqual([]);
          }
        }
      }
    }
  });

  it("every lesson walks the five-beat arc in order with grounded sources", async () => {
    const tracks = await allTracks();
    for (const track of tracks) {
      for (const course of track.courses) {
        for (const chapter of course.chapters) {
          for (const lesson of chapter.lessons) {
            const seen: Beat[] = [];
            for (const step of lesson.steps) {
              if (seen[seen.length - 1] !== step.beat) seen.push(step.beat);
              expect(step.description.length).toBeGreaterThan(10);
            }
            const firstIdx = seen.map((b) => BEATS.indexOf(b));
            for (let i = 1; i < firstIdx.length; i++) {
              expect(firstIdx[i]!).toBeGreaterThanOrEqual(firstIdx[i - 1]!);
            }
            expect(BEATS.every((b) => seen.includes(b)), `${lesson.id} missing a beat`).toBe(true);
            expect(lesson.sources.length).toBeGreaterThanOrEqual(2);
          }
        }
      }
    }
  });

  it("catalog entries match real track data", async () => {
    const tracks = await allTracks();
    const realIds = new Set(tracks.flatMap((t) => t.courses.flatMap((c) => c.chapters.flatMap((ch) => ch.lessons.map((l) => l.id)))));
    for (const entry of CATALOG) expect(realIds.has(entry.id)).toBe(true);
    expect(realIds.size).toBe(CATALOG.length);
  });
});
