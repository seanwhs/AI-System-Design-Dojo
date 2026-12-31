"use client";
import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { catalogCourse, catalogLesson, catalogNeighbors, TRACK_META } from "../catalog";
import type { Lesson } from "../types";
import { useStepPlayer } from "../hooks/useStepPlayer";
import type { PlaybackSpeed } from "../hooks/useStepPlayer";
import { useProgress } from "@/lib/progress";
import { DiagramPlayer } from "./DiagramPlayer";
import { CheckpointCard } from "./CheckpointCard";
import { CodeSyncPane } from "./CodeSyncPane";
import { SourceList } from "./SourceList";

export interface LessonViewProps {
  lesson: Lesson;
  /** Step to restore (deep link wins over localStorage — resolved by the page). */
  initialStep: number;
  /** URL pointed beyond the final step → clamp + toast. */
  outOfRangeStep: boolean;
}

const DIFF_LABEL: Record<Lesson["difficulty"], string> = {
  foundational: "Foundational",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

/**
 * Lesson surface: player + synced code pane + engine lens (inside the
 * player) + checkpoint quiz + sources + prev/next navigation.
 */
export function LessonView({ lesson, initialStep, outOfRangeStep }: LessonViewProps) {
  const player = useStepPlayer(lesson.steps.length, initialStep);
  const progress = useProgress();
  const warned = useRef(false);
  const router = useRouter();

  const meta = catalogLesson(lesson.id);
  const course = meta ? catalogCourse(meta.courseId) : undefined;
  const track = meta ? TRACK_META.find((t) => t.id === meta.trackId) : undefined;
  const neighbors = catalogNeighbors(lesson.id);
  const completed = progress.data.internals.completed.includes(lesson.id);
  const bookmarked = progress.data.internals.bookmarked.includes(lesson.id);

  useEffect(() => {
    if (outOfRangeStep && !warned.current) {
      warned.current = true;
      progress.toast("Step out of range — showing final step");
    }
  }, [outOfRangeStep, progress]);

  // Persist last-viewed step + mirror it into the URL query (?step=n).
  useEffect(() => {
    progress.setLastStep(lesson.id, player.index);
  }, [lesson.id, player.index, progress]);

  useEffect(() => {
    const current = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("step");
    const next = String(player.index);
    if (current !== next) {
      const params = new URLSearchParams(window.location.search);
      params.set("step", next);
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [player.index, router]);

  const onPlayPause = useCallback(() => player.toggle(), [player]);
  const onStepBy = useCallback((delta: number) => player.stepBy(delta), [player]);
  const onRestart = useCallback(() => player.restart(), [player]);
  const onSeek = useCallback((index: number) => player.goTo(index), [player]);
  const onSpeed = useCallback((s: PlaybackSpeed) => player.setSpeed(s), [player]);

  const isLastStep = player.index === lesson.steps.length - 1;
  const step = lesson.steps[player.index];

  if (!step) return null;

  return (
    <article className="internals-article">
      <nav aria-label="Breadcrumb" className="internals-crumb">
        {track ? <Link href="/internals/">{track.title}</Link> : null}
        {course ? <span> / {course.title}</span> : null}
      </nav>

      <header className="internals-head">
        <div>
          <h1 className="pagetitle" style={{ fontSize: "clamp(26px, 4vw, 38px)" }}>{lesson.title}</h1>
          <div className="internals-badges">
            <span className="chip">{lesson.minutes} min</span>
            <span className="chip">{DIFF_LABEL[lesson.difficulty]}</span>
            {lesson.stub ? <span className="chip amber">Compact lesson</span> : null}
            {completed ? <span className="chip jade">✓ completed</span> : null}
          </div>
        </div>
        <button
          type="button"
          onClick={() => progress.toggleBookmark(lesson.id)}
          aria-pressed={bookmarked}
          className={bookmarked ? "internals-bookmark on" : "internals-bookmark"}
        >
          {bookmarked ? <BookmarkCheck size={15} aria-hidden /> : <Bookmark size={15} aria-hidden />}
          {bookmarked ? "Bookmarked" : "Bookmark"}
        </button>
      </header>

      <div className="internals-grid">
        <div className="internals-main">
          <DiagramPlayer
            lesson={lesson}
            stepIndex={player.index}
            playing={player.playing}
            speed={player.speed}
            onPlayPause={onPlayPause}
            onStepBy={onStepBy}
            onRestart={onRestart}
            onSeek={onSeek}
            onSpeed={onSpeed}
          />
          {isLastStep && lesson.checkpointQuestion ? (
            <CheckpointCard
              question={lesson.checkpointQuestion}
              onPass={() => progress.completeLesson(lesson.id, 15)}
            />
          ) : null}
        </div>

        <aside className="internals-aside">
          <CodeSyncPane snippets={lesson.snippets} activeRef={step.codeRef} />
          <SourceList sources={lesson.sources} />
        </aside>
      </div>

      <nav aria-label="Lesson navigation" className="internals-nav">
        {neighbors.prev ? (
          <Link href={`/internals/${neighbors.prev.id}/`} className="internals-navlink">
            <ChevronLeft size={16} aria-hidden /> {neighbors.prev.title}
          </Link>
        ) : <span />}
        {neighbors.next ? (
          <Link href={`/internals/${neighbors.next.id}/`} className="internals-navlink">
            {neighbors.next.title} <ChevronRight size={16} aria-hidden />
          </Link>
        ) : <span />}
      </nav>
    </article>
  );
}
