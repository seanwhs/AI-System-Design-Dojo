import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CATALOG } from "@/internals/catalog";
import { getLesson } from "@/internals/tracks";
import { LessonPlayer } from "./lesson-player";

export const dynamicParams = false;
export function generateStaticParams() { return CATALOG.map((l) => ({ lesson: l.id })); }

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const { lesson } = await params;
  const meta = CATALOG.find((l) => l.id === lesson);
  return { title: meta?.title ?? "Data internals lesson" };
}

export default async function LessonPage({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  const meta = CATALOG.find((l) => l.id === lesson);
  if (!meta) notFound();
  const lessonData = await getLesson(lesson);
  if (!lessonData) notFound();
  return (
    <Suspense fallback={<p className="muted">Loading lesson…</p>}>
      <LessonPlayer lesson={lessonData} />
    </Suspense>
  );
}
