export interface Path { name: string; focus: string; about: string; modules: string[]; drills: string[] }
export const PATHS: Path[] = [
  { name: "AI application architect", about: "For the engineer who owns the feature itself: routing, retrieval, agents and evaluation, ending with the grounding, contradiction and drift drills. If you spend your days deciding what the model is allowed to do, start here.", focus: "Routing, retrieval, agents and evaluation", modules: ["control-plane", "retrieval", "evals", "agents", "security"], drills: ["grounding", "contradiction", "drift"] },
  { name: "AI infrastructure engineer", about: "For the person who keeps it up and affordable: serving physics, capacity arithmetic and cost attribution, with the retry and queue drills to feel why queues lie and refusals are a design act.", focus: "Serving, capacity and cost", modules: ["control-plane", "inference", "economics", "observability"], drills: ["retry", "queue"] },
  { name: "AI platform engineer", about: "For teams exposing AI to many internal users: orchestration boundaries, retry-safe tool execution, observability and security tenancy in one route.", focus: "Orchestration, reliability and tenancy", modules: ["control-plane", "idempotency", "agents", "observability", "security"], drills: ["retry", "grounding", "queue"] },
  { name: "AI systems architect", about: "The full sequence, all nine chapters and every drill, ending at the capstones. Expect a week of evenings; this is the book in order.", focus: "End-to-end trade-offs", modules: ["control-plane", "retrieval", "evals", "agents", "idempotency", "inference", "security", "economics", "observability"], drills: ["retry", "grounding", "contradiction", "drift", "queue"] },
  { name: "Reliability and security engineer", about: "Skips ahead to the failure story: idempotency, evaluation integrity, containment and SLO detection — built around the five incident drills.", focus: "Incidents, abuse and containment", modules: ["idempotency", "evals", "security", "observability"], drills: ["retry", "grounding", "contradiction", "drift", "queue"] },
];
export const READ_KEY = "dojo:read:v1";
export function parseRead(raw: string | null): string[] {
  try {
    const v: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch { return []; }
}
