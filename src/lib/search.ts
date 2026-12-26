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
export const INDEX: Entry[] = source.flatMap(([module, files]) => files.flatMap((f) => [
  ...[...(f.sections ?? []), ...(f.extraSections ?? []), ...(f.depth ?? [])].map(([heading, items]) => ({ module, heading, text: items.join(" ") })),
  ...(f.grids ?? []).flatMap((g) => g.rows.map((r) => ({ module, heading: g.title, text: r.join(". ") }))),
]));
/** Every word must appear. Heading matches rank first. */
export function search(query: string, limit = 20): Entry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const has = (s: string) => words.every((w) => s.toLowerCase().includes(w));
  return INDEX.filter((e) => has(`${e.heading} ${e.text}`)).sort((a, b) => Number(has(b.heading)) - Number(has(a.heading))).slice(0, limit);
}
