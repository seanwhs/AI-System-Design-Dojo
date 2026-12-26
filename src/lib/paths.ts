export interface Path { name: string; focus: string; modules: string[]; drills: string[] }
export const PATHS: Path[] = [
  { name: "AI application architect", focus: "Routing, retrieval, agents and evaluation", modules: ["control-plane", "retrieval", "evals", "agents", "security"], drills: ["grounding", "contradiction"] },
  { name: "AI infrastructure engineer", focus: "Serving, capacity and cost", modules: ["control-plane", "inference", "economics", "observability"], drills: ["retry"] },
  { name: "AI platform engineer", focus: "Orchestration, reliability and tenancy", modules: ["control-plane", "idempotency", "agents", "observability", "security"], drills: ["retry", "grounding"] },
  { name: "AI systems architect", focus: "End-to-end trade-offs", modules: ["control-plane", "retrieval", "evals", "agents", "idempotency", "inference", "security", "economics", "observability"], drills: ["retry", "grounding", "contradiction"] },
  { name: "Reliability and security engineer", focus: "Incidents, abuse and containment", modules: ["idempotency", "evals", "security", "observability"], drills: ["retry", "grounding", "contradiction"] },
];
export const READ_KEY = "dojo:read:v1";
export function parseRead(raw: string | null): string[] {
  try {
    const v: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch { return []; }
}
