"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { BELTS, beltFor, nextBeltGap } from "./belts";

/* ---------- shape ---------- */
export interface InternalsProgress {
  completed: string[];
  bookmarked: string[];
  lastStep: Record<string, number>;
}
export interface ProgressData {
  read: string[];
  takeaways: string[];
  foundations: string[];
  drills: Record<string, number>;
  quiz: Record<string, number>;
  xp: number;
  internals: InternalsProgress;
}
const EMPTY: ProgressData = {
  read: [], takeaways: [], foundations: [], drills: {}, quiz: {}, xp: 0,
  internals: { completed: [], bookmarked: [], lastStep: {} },
};
const KEY = "adsd.progress.v1";

function merge(base: ProgressData, raw: string): ProgressData {
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressData>;
    return {
      read: Array.isArray(parsed.read) ? parsed.read : base.read,
      takeaways: Array.isArray(parsed.takeaways) ? parsed.takeaways : base.takeaways,
      foundations: Array.isArray(parsed.foundations) ? parsed.foundations : base.foundations,
      drills: parsed.drills && typeof parsed.drills === "object" ? parsed.drills : base.drills,
      quiz: parsed.quiz && typeof parsed.quiz === "object" ? parsed.quiz : base.quiz,
      xp: typeof parsed.xp === "number" && parsed.xp >= 0 ? parsed.xp : base.xp,
      internals: {
        completed: parsed.internals && Array.isArray(parsed.internals.completed) ? parsed.internals.completed : [],
        bookmarked: parsed.internals && Array.isArray(parsed.internals.bookmarked) ? parsed.internals.bookmarked : [],
        lastStep: parsed.internals && parsed.internals.lastStep && typeof parsed.internals.lastStep === "object" ? parsed.internals.lastStep : {},
      },
    };
  } catch { return base; }
}

function load(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return merge(EMPTY, raw);
  } catch { /* private mode */ }
  return EMPTY;
}

/* ---------- context ---------- */
export interface ProgressApi {
  data: ProgressData;
  mounted: boolean;
  xp: number;
  beltIndex: number;
  beltName: string;
  gap: number | null;
  once: (list: "read" | "takeaways" | "foundations", id: string) => boolean;
  mark: (list: "read" | "takeaways" | "foundations", id: string, xp: number, label: string) => boolean;
  award: (xp: number, label: string) => void;
  recordDrill: (id: string, score: number) => void;
  recordQuiz: (topic: string, score: number) => void;
  setLastStep: (lessonId: string, step: number) => void;
  toggleBookmark: (lessonId: string) => void;
  completeLesson: (lessonId: string, xp: number) => boolean;
  toast: (text: string) => void;
  toastText: string | null;
}

const Ctx = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ProgressData>(EMPTY);
  const [mounted, setMounted] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage, which is unavailable during SSR
    setData(load());
    setMounted(true);
  }, []);

  const persist = useCallback((next: ProgressData) => {
    setData(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  }, []);

  const toast = useCallback((text: string) => {
    setToastMsg(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const award = useCallback((xp: number, label: string) => {
    setData((d) => {
      const next = { ...d, xp: d.xp + xp };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
    toast(`+${xp} XP · ${label}`);
  }, [toast]);

  const once = useCallback((list: "read" | "takeaways" | "foundations", id: string) => data[list].includes(id), [data]);

  const mark = useCallback((list: "read" | "takeaways" | "foundations", id: string, xp: number, label: string) => {
    if (data[list].includes(id)) return false;
    const next = { ...data, [list]: [...data[list], id], xp: data.xp + xp };
    persist(next);
    toast(`+${xp} XP · ${label}`);
    return true;
  }, [data, persist, toast]);

  const recordDrill = useCallback((id: string, score: number) => {
    const prev = data.drills[id];
    if (prev !== undefined && prev >= score) { persist({ ...data, drills: { ...data.drills, [id]: prev } }); return; }
    const gained = prev === undefined ? Math.max(10, score * 6) : Math.max(0, (score - prev) * 6);
    persist({ ...data, drills: { ...data.drills, [id]: score }, xp: data.xp + gained });
    if (gained > 0) toast(`+${gained} XP · drill cleared`);
  }, [data, persist, toast]);

  const recordQuiz = useCallback((topic: string, score: number) => {
    const prev = data.quiz[topic] ?? 0;
    if (score <= prev) return;
    persist({ ...data, quiz: { ...data.quiz, [topic]: score }, xp: data.xp + (score - prev) * 10 });
    toast(`+${(score - prev) * 10} XP · quiz improved`);
  }, [data, persist, toast]);

  const setLastStep = useCallback((lessonId: string, step: number) => {
    if (data.internals.lastStep[lessonId] === step) return;
    persist({ ...data, internals: { ...data.internals, lastStep: { ...data.internals.lastStep, [lessonId]: step } } });
  }, [data, persist]);

  const toggleBookmark = useCallback((lessonId: string) => {
    const has = data.internals.bookmarked.includes(lessonId);
    const bookmarked = has ? data.internals.bookmarked.filter((b) => b !== lessonId) : [...data.internals.bookmarked, lessonId];
    persist({ ...data, internals: { ...data.internals, bookmarked } });
  }, [data, persist]);

  const completeLesson = useCallback((lessonId: string, xp: number) => {
    if (data.internals.completed.includes(lessonId)) return false;
    persist({ ...data, internals: { ...data.internals, completed: [...data.internals.completed, lessonId] }, xp: data.xp + xp });
    toast(`+${xp} XP · internals lesson complete`);
    return true;
  }, [data, persist, toast]);

  const beltIndex = beltFor(data.xp);
  const api = useMemo<ProgressApi>(() => ({
    data, mounted, xp: data.xp, beltIndex,
    beltName: BELTS[beltIndex]?.name ?? "White Belt",
    gap: nextBeltGap(data.xp),
    once, mark, award, recordDrill, recordQuiz, setLastStep, toggleBookmark, completeLesson, toast, toastText: toastMsg,
  }), [data, mounted, beltIndex, once, mark, award, recordDrill, recordQuiz, setLastStep, toggleBookmark, completeLesson, toast, toastMsg]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useProgress(): ProgressApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
  return ctx;
}

export { BELTS, beltFor, nextBeltGap };
