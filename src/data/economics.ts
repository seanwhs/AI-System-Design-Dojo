export const diagrams = [`flowchart LR
  M[Model, retrieval, tool calls] -- usage event --> Q[Queue] --> D{Seen event id?}
  D -- no --> L[(Ledger)] --> T[Cost per tenant and successful task]
  D -- yes --> X[Ignore duplicate]
  Q -. ledger down: retry .-> Q
  T --> B{Over budget?} -- yes --> Th[Throttle tenant or use cheaper route]`];
export const sections: [string, string[]][] = [
  ["Objectives", ["Attribute cost to tenants and tasks, including retries and failures."]],
  ["Problem and mechanism", ["The invoice gives a total. Decisions need cost by tenant, step and successful outcome.", "Emit one event per billable call with a unique id, then deduplicate because delivery can repeat.", "Divide all spend, including failed work, by successful tasks."]],
  ["Trade-offs", ["Price at event time: immediate, but drifts from the invoice.", "Allocate the invoice afterwards: matches finance, too late to stop runaway spend. Many systems need both."]],
  ["Failure modes", ["Retries left untagged: hidden amplification.", "Lost events: ledger below invoice. Reconcile monthly.", "Shared GPU cost ignored: heavy tenants look profitable. State the allocation rule."]],
  ["Operations (illustrative)", ["Invariants: every billable call has a tenant; an event counts once.", "Budget per tenant per day, alert at 80%, throttle at 100%. Ledger lag p95 under 60 s; within 2% of invoice. The FinOps owner rolls back routing changes that raise cost per success."]],
  ["Do you need AI here?", ["No. Attribution is accounting."]],
  ["Exercise", ["Use the agent-step and unit-economics calculators to find where one tenant stops being profitable."]],
  ["Knowledge check", ["A cheaper model halves cost per call. Is it cheaper? (Only if cost per successful task falls.)"]],
];
export const prompt = "This module needs no prompt: attribution is deterministic code.";
