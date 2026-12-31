"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { LessonView } from "@/internals/components/LessonView";
import type { Lesson } from "@/internals/types";

/** Client wrapper: resolves ?step=n against the lesson length, clamps
 *  out-of-range values, and hands off to the shared LessonView. */
export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const search = useSearchParams();
  const raw = search.get("step");
  const parsed = raw === null ? NaN : Number.parseInt(raw, 10);
  const valid = Number.isInteger(parsed) && parsed >= 0 && parsed < lesson.steps.length;
  const outOfRange = raw !== null && !valid;
  const lastStep = typeof window === "undefined" ? 0 : readLastStep(lesson.id);
  const initialStep = valid ? parsed : Math.min(lastStep, lesson.steps.length - 1);
  useEffect(() => { if (outOfRange) history.replaceState(null, "", "?step=" + (lesson.steps.length - 1)); }, [outOfRange, lesson.steps.length]);
  return <LessonView lesson={lesson} initialStep={Math.max(0, initialStep)} outOfRangeStep={outOfRange} />;
}

function readLastStep(id: string): number {
  try {
    const raw = localStorage.getItem("adsd.progress.v1");
    if (!raw) return 0;
    const data = JSON.parse(raw) as { internals?: { lastStep?: Record<string, number> } };
    return data.internals?.lastStep?.[id] ?? 0;
  } catch { return 0; }
}
