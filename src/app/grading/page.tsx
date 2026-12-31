"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { QUIZ, QUIZ_TOPICS, type QuizTopic } from "@/data/quiz";
import { MODULE_META, moduleOrder } from "@/data/meta";
import { BOOKS } from "@/lib/search";
import { mulberry32 } from "@/app/labs/labkit";
import { Pager } from "@/components/cards";
import { useProgress } from "@/lib/progress";

interface Flash { q: string; level: string; a: string; trap?: string; hall: string }

export default function GradingPage() {
  const [mode, setMode] = useState<"quiz" | "flash">("quiz");
  const deck = useMemo<Flash[]>(() => {
    const list: Flash[] = [];
    moduleOrder.forEach((mid) => (BOOKS[mid]?.interview ?? []).forEach((qa) => list.push({ ...qa, hall: MODULE_META[mid]?.title ?? mid })));
    const rng = mulberry32(11);
    return list.map((x) => [rng(), x] as [number, Flash]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }, []);

  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / Grading hall</div>
    <span className="kicker reveal">Assessment</span>
    <h1 className="pagetitle reveal">The grading hall</h1>
    <p className="lede reveal">Two ways to test yourself: the foundations problem bank (every item carries its rationale), and
      interview flashcards drawn from all nine halls — {deck.length} questions with their traps. Your belt and XP live in the header; the design grader for capstones is <Link href="/grader/">here</Link>.</p>
    <div className="segctl" style={{ margin: "20px 0" }} role="group" aria-label="Grading mode">
      <button className={mode === "quiz" ? "on" : ""} onClick={() => setMode("quiz")}>🎯 Problem bank ({QUIZ.length} items)</button>
      <button className={mode === "flash" ? "on" : ""} onClick={() => setMode("flash")}>🃏 Interview flashcards ({deck.length})</button>
    </div>
    <div className="quiz-shell">
      {mode === "quiz" ? <QuizRunner topics={QUIZ_TOPICS} /> : <FlashRunner deck={deck} />}
    </div>
    <Pager prev={["/glossary/", "Glossary"]} next={["/about/", "Provenance"]} />
  </>;
}

function QuizRunner({ topics }: { topics: Record<QuizTopic, { label: string; description: string }> }) {
  const progress = useProgress();
  const [topic, setTopic] = useState<QuizTopic | "all" | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const items = topic === null ? [] : topic === "all" ? QUIZ : QUIZ.filter((q) => q.topic === topic);

  if (topic === null) {
    return (
      <div className="card"><h3>Choose a topic</h3>
        <p className="small muted" style={{ marginBottom: 14 }}>Scored 10 XP per correct answer, first attempt counts. Best scores persist locally.</p>
        <div className="chips">
          <button className="chip iris" style={{ cursor: "pointer" }} onClick={() => { setTopic("all"); setI(0); setScore(0); setAnswered(false); setPicked(null); }}>Everything ({QUIZ.length})</button>
          {(Object.keys(topics) as QuizTopic[]).map((t) => (
            <button key={t} className="chip iris" style={{ cursor: "pointer" }} onClick={() => { setTopic(t); setI(0); setScore(0); setAnswered(false); setPicked(null); }}>
              {topics[t].label} ({QUIZ.filter((q) => q.topic === t).length})
            </button>
          ))}
        </div>
        {progress.mounted && Object.keys(progress.data.quiz).length > 0 ? (
          <p className="small muted" style={{ marginTop: 12 }}>Best so far: {Object.entries(progress.data.quiz).map(([t, s]) => `${topics[t as QuizTopic]?.label ?? t} ${s}`).join(" · ")}</p>
        ) : null}
      </div>
    );
  }

  if (i >= items.length) {
    return (
      <div className="qcard">
        <div className="qn">result</div>
        <div className="qp">{score} / {items.length} correct</div>
        <div className={`callout ${score / items.length >= 0.8 ? "tip" : score / items.length >= 0.5 ? "example" : "warn"}`}>
          <div className="t">Verdict</div>
          {score / items.length >= 0.8 ? "Belt-tight. The rationales below the surface are yours now." : score / items.length >= 0.5 ? "Halfway home — reread the rationales you missed; they are the lesson." : "The rationales are the curriculum. Take the topic again after the corresponding unit."}
        </div>
        <div className="btnrow">
          <button className="btn ghost small" onClick={() => { setI(0); setScore(0); setAnswered(false); setPicked(null); }}>Try again</button>
          <button className="btn ghost small" onClick={() => setTopic(null)}>Change topic</button>
        </div>
      </div>
    );
  }

  const q = items[i]!;
  return (
    <div className="qcard">
      <div className="qn">question {i + 1} of {items.length} · {topics[q.topic]?.label} · score {score}</div>
      <div className="qp">{q.prompt}</div>
      <div className="opts" role="group" aria-label="Answer options">
        {q.options.map((o, oi) => (
          <button key={oi} className={`opt${answered ? (oi === q.answer ? " correct" : oi === picked ? " wrong" : "") : ""}`} disabled={answered}
            onClick={() => {
              if (answered) return;
              setAnswered(true); setPicked(oi);
              if (oi === q.answer) setScore((s) => s + 1);
            }}>{o}</button>
        ))}
      </div>
      {answered && (
        <>
          <div className={`rationale ${picked === q.answer ? "good" : "bad"}`}>
            <b>{picked === q.answer ? "correct" : "not quite"}</b>
            {q.rationale}
            {q.ref ? <span className="mono small muted" style={{ display: "block", marginTop: 6 }}>revisits: {q.ref}</span> : null}
          </div>
          <div className="btnrow">
            <button className="btn primary small" onClick={() => {
              const nextI = i + 1;
              setAnswered(false); setPicked(null);
              if (nextI === items.length) {
                progress.recordQuiz(topic as string, score);
              }
              setI(nextI);
            }}>{i + 1 === items.length ? "See result" : "Next question"}</button>
          </div>
        </>
      )}
    </div>
  );
}

function FlashRunner({ deck }: { deck: Flash[] }) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const q = deck[idx]!;
  return (
    <>
      <div className="flashcard">
        <div className={`flash-inner${flipped ? " flipped" : ""}`} onClick={() => setFlipped((f) => !f)} role="button" tabIndex={0}
          onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlipped((f) => !f); } }}
          aria-label="Flashcard — click or press Enter to flip">
          <div className="flash-face front">
            <span className={`lvl ${q.level}`}>{q.level} · {q.hall}</span>
            <div className="qp" style={{ fontSize: 17 }}>{q.q}</div>
            <div className="small muted" style={{ marginTop: "auto" }}>click to flip</div>
          </div>
          <div className="flash-face back">
            <span className="chip jade">the answer</span>
            <p className="small" style={{ color: "var(--ink2)", margin: "4px 0" }}>{q.a}</p>
            {q.trap ? <div className="trap"><b className="mono small" style={{ color: "var(--coral)" }}>THE TRAP</b><br />{q.trap}</div> : null}
          </div>
        </div>
      </div>
      <div className="btnrow">
        <button className="btn ghost small" onClick={() => { setIdx((idx + deck.length - 1) % deck.length); setFlipped(false); }}>◀</button>
        <span className="small muted" style={{ alignSelf: "center" }}>{idx + 1} / {deck.length}</span>
        <button className="btn ghost small" onClick={() => { setIdx((idx + 1) % deck.length); setFlipped(false); }}>▶</button>
      </div>
    </>
  );
}
