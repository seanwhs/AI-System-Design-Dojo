export const DOMAINS = {
  "control-plane": ["Control plane and application architecture", []],
  "rag-memory": ["Retrieval and memory", ["control-plane"]],
  agents: ["Agents and orchestration", ["control-plane", "rag-memory", "evals"]],
  inference: ["Inference and serving", ["control-plane"]],
  evals: ["Evaluation and testing", ["control-plane"]],
  security: ["Security and governance", ["control-plane", "rag-memory", "agents"]],
  economics: ["Economics and capacity", ["inference", "rag-memory", "agents"]],
  observability: ["Observability and reliability", ["inference", "agents", "evals"]],
  "case-studies": ["Integrated case studies", ["control-plane", "rag-memory", "agents", "inference", "evals", "security", "economics", "observability"]],
} as const;
export type DomainId = keyof typeof DOMAINS;
/** Textbook blurb, audience and outcomes per domain. Additive to DOMAINS so the graph logic stays pure. */
export const DOMAIN_META: Record<DomainId, { tagline: string; who: string; outcomes: string[] }> = {
  "control-plane": { tagline: "The machine around the model: routing, versions, rollout and rollback for everything text touches.",
    who: "Every engineer who ships an AI feature and has to answer “which prompt is live?”",
    outcomes: ["Draw the request path and name each stage’s contract", "Turn implicit decisions (timeout, retry, route) into config with owners", "Plan a prompt or model rollout like a database migration"] },
  "rag-memory": { tagline: "Hybrid retrieval, ranking fusion, and the discipline of changing an index while users depend on it.",
    who: "Application architects and data engineers standing up retrieval products.",
    outcomes: ["Explain why BM25 and dense retrieval miss different questions", "Design a recall gate that slices by tenant", "Migrate embedding models with shadow comparison and pointer cutover"] },
  agents: { tagline: "Loops where a model picks the steps — bounded by code, gated by humans, auditable after the fact.",
    who: "Teams moving from chatbots to delegated work.",
    outcomes: ["Decide the least agency that works", "Write loop bounds that never ask the model", "Design tool surfaces that are security perimeters"] },
  inference: { tagline: "Prefill versus decode, KV-cache budgets, admission control and honest overload behavior.",
    who: "Platform and infra engineers who will own GPUs or regret renting them.",
    outcomes: ["Do the KV memory arithmetic that predicts incidents", "Refuse requests early with real reasons", "Separate interactive, agent and batch traffic before it hurts"] },
  evals: { tagline: "Golden sets, judges with confidence intervals, and release gates that survive deadlines.",
    who: "Everyone who has to prove a change made things better.",
    outcomes: ["Build the eval pyramid: checks, judgment, humans", "Calibrate and pin a model judge", "Write gate rules before the release that needs them"] },
  security: { tagline: "Prompt injection accepted as a premise; authority, tenancy and egress engineered as containment.",
    who: "Security reviewers and the engineers who must pass them.",
    outcomes: ["Break the lethal trifecta in any design", "Move authorization from prose to code", "Wire detection, canaries and kill switches"] },
  economics: { tagline: "The ledger that turns roadmap arguments into arithmetic: cost per successful task, budgets, break-even.",
    who: "Tech leads defending a budget and finance partners who ask hard questions.",
    outcomes: ["Emit usage events at decision grain", "Compute cost per success, not per call", "Run the host-versus-rent calculation honestly"] },
  observability: { tagline: "Traces with versions, SLO burn alerting, and catching the failures that return HTTP 200.",
    who: "On-call engineers of AI services who are about to learn it the hard way.",
    outcomes: ["Instrument decisions, not just calls", "Define “good” and alert on budget burn", "Prove detection with drills, not dashboards"] },
  "case-studies": { tagline: "Incident drills and capstones where every preceding chapter is load-bearing at once.",
    who: "Seniors and leads preparing for design interviews and real launches.",
    outcomes: ["Triage a multi-tenant incident from evidence", "Score your own designs against the rubric", "Rehearse rollbacks and unknown outcomes"] },
};

export type Graph = Record<string, readonly string[]>;
export const ids = Object.keys(DOMAINS) as DomainId[];
export const graph: Graph = Object.fromEntries(ids.map((i) => [i, DOMAINS[i][1]]));

/** All prerequisites, ordered so each follows its own. Throws on cycles and unknown ids. */
export function prerequisites(id: string, g: Graph = graph): string[] {
  const done = new Set<string>(), path = new Set<string>();
  const visit = (n: string) => {
    if (done.has(n)) return;
    if (path.has(n)) throw new Error(`Cycle at ${n}`);
    const deps = g[n];
    if (!deps) throw new Error(`Unknown domain ${n}`);
    path.add(n); deps.forEach(visit); path.delete(n); done.add(n);
  };
  visit(id);
  done.delete(id);
  return [...done];
}
export const dependents = (id: string, g: Graph = graph) =>
  Object.keys(g).filter((n) => g[n]?.includes(id));
