import * as control_plane from "@/data/control-plane";
import * as control_plane_deep from "@/data/control-plane-deep";
import * as retrieval from "@/data/retrieval";
import * as retrieval_deep from "@/data/retrieval-deep";
import * as agents from "@/data/agents";
import * as agents_deep from "@/data/agents-deep";
import * as idempotency from "@/data/idempotency";
import * as idempotency_deep from "@/data/idempotency-deep";
import * as inference from "@/data/inference";
import * as inference_deep from "@/data/inference-deep";
import * as evals from "@/data/evals";
import * as evals_deep from "@/data/evals-deep";
import * as security from "@/data/security";
import * as security_deep from "@/data/security-deep";
import * as economics from "@/data/economics";
import * as economics_deep from "@/data/economics-deep";
import * as observability from "@/data/observability";
import * as observability_deep from "@/data/observability-deep";
import type { Chapter } from "@/data/chapter";
import { chapter as control_plane_ch } from "@/data/control-plane-book";
import { chapter as retrieval_ch } from "@/data/retrieval-book";
import { chapter as agents_ch } from "@/data/agents-book";
import { chapter as idempotency_ch } from "@/data/idempotency-book";
import { chapter as inference_ch } from "@/data/inference-book";
import { chapter as evals_ch } from "@/data/evals-book";
import { chapter as security_ch } from "@/data/security-book";
import { chapter as economics_ch } from "@/data/economics-book";
import { chapter as observability_ch } from "@/data/observability-book";

export const TITLES: Record<string, string> = { "control-plane": "Control plane", retrieval: "Retrieval", agents: "Agents", idempotency: "Idempotency", inference: "Inference", evals: "Evaluation", security: "Security", economics: "Economics", observability: "Observability" };
type Data = { sections?: [string, string[]][]; extraSections?: [string, string[]][]; depth?: [string, string[]][]; grids?: { title: string; rows: string[][] }[] };
export interface Entry { module: string; heading: string; text: string }
const source: [string, Data[]][] = [
  ["control-plane", [control_plane, control_plane_deep]],
  ["retrieval", [retrieval, retrieval_deep]],
  ["agents", [agents, agents_deep]],
  ["idempotency", [idempotency, idempotency_deep]],
  ["inference", [inference, inference_deep]],
  ["evals", [evals, evals_deep]],
  ["security", [security, security_deep]],
  ["economics", [economics, economics_deep]],
  ["observability", [observability, observability_deep]],
];
/** Long-form chapters are indexed by their readable blocks so search lands on prose, not only bullets. */
function flattenChapter(module: string, ch: Chapter): Entry[] {
  const out: Entry[] = [
    { module, heading: ch.title, text: [ch.summary, ...ch.intro].join(" ") },
    ...ch.concepts.map((c) => ({ module, heading: c.term, text: `${c.plain} ${c.detail}` })),
    ...ch.sections.map((s) => ({ module, heading: s.h, text: [s.paras.join(" "), ...(s.points ?? []).map(([a, b]) => `${a}. ${b}`).join(" "), s.aside?.body ?? ""].join(" ") })),
    ...(ch.example ? [{ module, heading: `Worked example: ${ch.example.title}`, text: [ch.example.setup, ...ch.example.steps, ch.example.outcome].join(" ") }] : []),
    ...[...(ch.patterns ?? []).map((p) => ({ module, heading: `Pattern: ${p.name}`, text: `${p.problem} ${p.move} ${p.watch}` })),
      ...(ch.antipatterns ?? []).map((p) => ({ module, heading: `Anti-pattern: ${p.name}`, text: `${p.problem} ${p.move} ${p.watch}` }))],
    ...(ch.interview ?? []).map((q) => ({ module, heading: `Interview: ${q.q}`, text: `${q.a} ${q.trap ?? ""}` })),
    { module, heading: "Chapter takeaways", text: ch.takeaways.join(" ") },
  ];
  return out;
}
const chapters: [string, Chapter][] = [
  ["control-plane", control_plane_ch], ["retrieval", retrieval_ch], ["agents", agents_ch], ["idempotency", idempotency_ch],
  ["inference", inference_ch], ["evals", evals_ch], ["security", security_ch], ["economics", economics_ch], ["observability", observability_ch],
];
export const BOOKS: Record<string, Chapter> = Object.fromEntries(chapters);
export const INDEX: Entry[] = [
  ...source.flatMap(([module, files]) => files.flatMap((f) => [
    ...[...(f.sections ?? []), ...(f.extraSections ?? []), ...(f.depth ?? [])].map(([heading, items]) => ({ module, heading, text: items.join(" ") })),
    ...(f.grids ?? []).flatMap((g) => g.rows.map((r) => ({ module, heading: g.title, text: r.join(". ") }))),
  ])),
  ...chapters.flatMap(([module, ch]) => flattenChapter(module, ch)),
];
/** Every word must appear. Heading matches rank first. */
export function search(query: string, limit = 20): Entry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const has = (s: string) => words.every((w) => s.toLowerCase().includes(w));
  return INDEX.filter((e) => has(`${e.heading} ${e.text}`)).sort((a, b) => Number(has(b.heading)) - Number(has(a.heading))).slice(0, limit);
}
