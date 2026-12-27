export const diagrams = [`flowchart LR
  R[Request + trace id] --> Ro[Router] --> Re[Retrieval] --> M[Model] --> T[Tool]
  Ro & Re & M & T --> F[Field allow-list] --> C[(Telemetry)]
  T --> L[(Receipts)]
  M --> V{Claims match receipts?}
  L --> V
  V -- no --> A[Alert and contain]
  C --> B{Fast burn?} -- yes --> A
  C -. pipeline down .-> A`];
export const sections: [string, string[]][] = [
  ["Objectives", ["Define service and quality SLOs, and detect failures that return success."]],
  ["Problem and mechanism", ["HTTP success says nothing about whether the answer or action was right.", "Trace each step with tenant, model, prompt and retrieval versions, tokens and latency.", "Burn rate compares the observed error ratio with the ratio the SLO allows. Long and short windows together cut stale alerts."]],
  ["Trade-offs", ["Log full content: easier debugging, large privacy and retention burden.", "Log metadata only (this code): safer, needs a controlled way to sample content when investigating."]],
  ["Failure modes", ["Only averages: one tenant’s outage is hidden. Slice by tenant.", "Model reports success: compare with receipts.", "Telemetry stops: no data looks like no errors. Alert on missing data."]],
  ["Operations (illustrative)", ["SLOs: 99.9% availability; 99% of sampled answers grounded. Page at burn rate 14.4 on 1 h and 5 min windows.", "Invariants: every tool call has a trace and receipt; no prompt text in metrics. The on-call owner rolls back the last model, prompt or index change."]],
  ["Do you need AI here?", ["Receipt and budget checks are plain code. Use a model judge only to sample quality."]],
  ["Exercise", ["Add a ticket-level alert with a slower window and lower threshold."]],
  ["Knowledge check", ["Why require the short window too? (The problem may already have stopped.)"]],
];
export const prompt = "This module needs no prompt: these checks are deterministic code.";
