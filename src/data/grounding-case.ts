export const evidence = `FICTIONAL SCENARIO. All figures, including $47K, are invented.
day 0   deploy  query_encoder embed-v1 -> embed-v2   (index job: not scheduled)
day 3   support "copilot cites the wrong policy" (tenant 14)
day 9   support same complaint (tenants 3, 14, 22)

metrics (day 0 before -> after)
  error_rate 0.1% -> 0.1%     p95 1.8s -> 1.7s     answers_with_citations 96% -> 96%
  llm_judge_fluency 4.6 -> 4.6     ticket_escalations 8% -> 19%
trace   query_embedding_model=embed-v2  index_embedding_model=embed-v1  dims=1024/1024
config  { "recallGate": null, "versionCheck": false, "cacheKey": "tenant+query" }`;
export const steps: [string, string[], number, string][] = [
  ["Detection: which signal matters most?", ["Fluency score is steady", "Escalations more than doubled", "Latency improved"], 1, "Fluency and citation presence do not measure whether the right passage was retrieved."],
  ["Severity?", ["High: many tenants get wrong grounded answers", "Low: nothing is erroring", "Medium: one tenant complained"], 0, "The encoder is shared, so every tenant is exposed even if few have complained."],
  ["Containment?", ["Ask the model to be more careful", "Restart the service", "Roll the query encoder back to embed-v1 and purge answers cached since day 0"], 2, "This restores one vector space, and stale answers cannot linger in the cache."],
  ["Was there cross-tenant leakage?", ["Yes, wrong answers prove it", "Unproven: audit retrieved ids against their tenant", "No, so skip the check"], 1, "Poor relevance and broken isolation are different faults. Check the traces."],
  ["Root cause?", ["The language model got worse", "Query and index used different embedding models with no check", "The documents are badly written"], 1, "Equal dimensions hid the incompatibility."],
  ["Recovery: how do you move to embed-v2?", ["Re-embed in place", "Build a second index, backfill, pass the recall gate, switch", "Upgrade the encoder again at night"], 1, "A parallel index keeps a working rollback."],
  ["Prevention?", ["Version check on each query and a per-tenant recall gate", "A larger context window", "Weekly manual spot checks"], 0, "Both run without relying on the model's answer."],
  ["Verification?", ["Complaints stop", "The judge scores the answers well", "Golden queries pass per tenant and a mismatch is rejected in a test"], 2, "Verification must exercise the failure itself."],
];
export const postmortem: [string, string][] = [
  ["Timeline", "Day 0 encoder upgrade, day 3 first report, day 9 pattern recognized."],
  ["Detection gap", "No retrieval metric, no version telemetry alert, and complaints handled one by one."],
  ["Cost (invented)", "$31K extra ticket handling + $12K customer credits + $4K re-embedding and engineering = $47K."],
  ["Corrective actions", "Version check, recall gate in CI and canary, embedding version in cache keys, escalation alert per tenant."],
  ["Verification commands", "npx vitest run src/lib/naive-search.test.ts src/lib/retrieval.test.ts"],
];
export const diagrams = [`flowchart TD
  R[Wrong grounded answers] --> A[Mixed vector spaces]
  A --> B[Encoder changed without re-index]
  A --> C[No version check]
  R --> D[Nine days undetected]
  D --> E[No recall gate]
  D --> F[Fluency treated as quality]`, `flowchart LR
  U[Encoder upgrade] --> W[Wrong passages] --> M[Fluent wrong answer] --> K[Cached] --> T[Escalations]
  W -. guard rejects .-> S[Keyword fallback]
  T -. rollback .-> O[Old encoder + purge]`];
