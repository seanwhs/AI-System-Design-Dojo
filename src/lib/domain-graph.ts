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
