export interface Grid { title: string; head: string[]; rows: string[][] }
export const depth: [string, string[]][] = [
  ["BM25", ["Scores exact term matches. Rare terms weigh more (IDF), repeats saturate (k1) and long documents are normalized (b). It needs no model, so it survives an embedding outage."]],
  ["Approximate nearest neighbor search", ["Exact search compares the query with every vector: cost grows with N × dimensions.", "HNSW keeps layered proximity graphs, searches greedily from the sparse top layer downward and widens the candidate list at the bottom. M trades memory for connectivity; efSearch trades latency for recall.", "Filtered search is a trap: filtering after the graph search can return fewer than k results. Test recall with your most selective tenant."]],
  ["Capacity estimate (illustrative)", ["10 million chunks × 768 dimensions × 4 bytes = 30.7 GB of raw vectors, before graph links, replicas and the second index needed during migration."]],
  ["Chunking strategies", ["Fixed windows are simple and mediocre; structure-aware chunking (headers, tables, code blocks, list items) preserves the boundaries that make citations honest.", "Overlap trades storage for continuity at edges. Tables rendered as prose mislead the model into inventing columns; code split mid-function cites the opposite of the source.", "Chunking changes are index changes: they re-embed the corpus and run the shadow migration, not a Friday deploy."]],
  ["Query understanding", ["Rewrite and expansion are model calls with their own failure modes: expansion can add the very wrongness it was meant to fix. Gate them like bundles.", "Route by query shape: exact-identifier queries lean lexical, exploratory queries lean dense; the router is config with slice evidence, not taste."]],
  ["Context assembly", ["Deduplicate near-identical passages, order for the model (most authoritative first), and spend the context budget deliberately: the top slice gets full passages, the tail gets summaries with pointers.", "Every assembled passage carries provenance: document, revision, section, tenant — the citation the user clicks and the delete event that must propagate both read from it."]],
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
  { title: "Chunking choices", head: ["Strategy", "Best for", "Cost", "Breaks when"], rows: [
    ["Fixed windows", "Uniform prose", "Lowest", "Structure matters"],
    ["Structure-aware (headers, tables)", "Documents with sections", "Parsing effort", "Source structure is unreliable"],
    ["Table rendering", "Tabular facts", "Storage and pipeline", "Tables are decorative"],
    ["Code-aware splits", "Repositories and docs with code", "Language parsing", "Mixed-language corpus"],
    ["Parent-child (retrieve small, cite big)", "Precision with context", "Two-tier storage", "Parents grow unbounded"]] },
];
