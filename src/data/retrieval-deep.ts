export interface Grid { title: string; head: string[]; rows: string[][] }
export const depth: [string, string[]][] = [
  ["BM25", ["Scores exact term matches. Rare terms weigh more (IDF), repeats saturate (k1) and long documents are normalized (b). It needs no model, so it survives an embedding outage."]],
  ["Approximate nearest neighbor search", ["Exact search compares the query with every vector: cost grows with N × dimensions.", "HNSW keeps layered proximity graphs, searches greedily from the sparse top layer downward and widens the candidate list at the bottom. M trades memory for connectivity; efSearch trades latency for recall.", "Filtered search is a trap: filtering after the graph search can return fewer than k results. Test recall with your most selective tenant."]],
  ["Capacity estimate (illustrative)", ["10 million chunks × 768 dimensions × 4 bytes = 30.7 GB of raw vectors, before graph links, replicas and the second index needed during migration."]],
];
export const grids: Grid[] = [
  { title: "Alternatives", head: ["Approach", "Choose when", "Cost and latency", "Breaks when"], rows: [
    ["SQL or filters", "Exact fields answer the question", "Lowest", "Questions are free text"],
    ["BM25", "Codes, names, legal terms", "Low", "Users paraphrase"],
    ["Dense only", "Paraphrase dominates", "Embedding per query", "Rare identifiers matter"],
    ["Hybrid + RRF", "Mixed traffic", "Two indexes", "Indexes drift apart"],
    ["Hybrid + reranker", "Golden set shows a gain", "Highest", "Latency budget is tight"],
    ["Fine-tuning", "Changing behavior or format", "Training and evaluation", "Facts change often or need citations"]] },
  { title: "Threat model", head: ["Threat", "Entry point", "Control", "Residual risk"], rows: [
    ["Cross-tenant disclosure", "Missing filter, shared cache", "Filter inside query, tenant in cache key", "Mislabelled document"],
    ["Indirect prompt injection", "Text inside a document", "No tool authority from retrieved text", "Misleading answer"],
    ["Index poisoning", "Ingestion source", "Source allow-list, provenance, quarantine", "Trusted source compromised"],
    ["Stale or deleted data", "One index not updated", "Delete propagation and reconciliation", "Delay until reconciled"],
    ["Resource exhaustion", "Huge queries or k", "Length limits, k cap, rate limit", "Many valid requests"]] },
  { title: "Failure runbook", head: ["Symptom", "Detect", "Contain", "Recover"], rows: [
    ["Fluent wrong answers", "Golden queries, escalations", "Roll back encoder", "Rebuild and gate new index"],
    ["Few or no results", "Result count per tenant", "Keyword fallback", "Fix filter or ef setting"],
    ["Latency spike", "p95 per stage", "Skip reranker", "Rebalance or add replicas"]] },
];
