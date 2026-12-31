/** Display metadata for the nine halls and the belt/nav chrome. */
export interface ModuleMeta { title: string; subtitle: string; icon: string; hue: string }

export const MODULE_META: Record<string, ModuleMeta> = {
  "control-plane": { title: "Control plane", subtitle: "Routing, config bundles and the levers that stop incidents", icon: "🛞", hue: "blue" },
  retrieval: { title: "Retrieval & memory", subtitle: "Hybrid search, gates, caches and migrations", icon: "🧭", hue: "iris" },
  agents: { title: "Agents & orchestration", subtitle: "Loops, tools, guardrails and cost ceilings", icon: "🕸️", hue: "jade" },
  idempotency: { title: "Idempotency & retries", subtitle: "Making destructive work safe to repeat", icon: "🪢", hue: "amber" },
  inference: { title: "Inference & serving", subtitle: "GPU physics, batching, KV cache and rollout", icon: "🔥", hue: "coral" },
  evals: { title: "Evaluation", subtitle: "Golden sets, gates, judges and slice discipline", icon: "🎯", hue: "jade" },
  security: { title: "Security & containment", subtitle: "Prompt injection, tenancy and blast radius", icon: "🛡️", hue: "coral" },
  economics: { title: "Economics", subtitle: "Unit economics, attribution and affordability", icon: "⚖️", hue: "amber" },
  observability: { title: "Observability", subtitle: "Signals, SLOs and seeing silent failures", icon: "🔭", hue: "iris" },
};

export const moduleOrder = ["control-plane", "retrieval", "agents", "idempotency", "inference", "evals", "security", "economics", "observability"] as const;
export type ModuleId = (typeof moduleOrder)[number];

/** Longer titles used on the hall pages themselves. */
export const MODULE_LONG: Record<string, string> = {
  "control-plane": "AI control plane and routing",
  retrieval: "Hybrid retrieval and embedding migration",
  agents: "Bounded agents and human approval",
  idempotency: "Idempotency and retry-safe tool execution",
  inference: "Inference scheduling and admission control",
  evals: "Evaluation and release gates",
  security: "Prompt injection, authorization and tenancy",
  economics: "Cost attribution and unit economics",
  observability: "Observability, SLOs and silent failures",
};
