import type { Grid } from "@/components/grids";
export const guard = `flowchart LR
  R[Request] --> E[Estimate maximum cost] --> B{Reserve within budget?}
  B -- no --> D[Reject or degrade]
  B -- yes --> C[Call model] --> S[Settle actual cost]
  C -. timeout .-> H[Keep reservation until reconciled]`;
export const depth: [string, string[]][] = [
  ["Cache break-even", ["If a cache write costs 1.25 and a read 0.10 relative to normal input, two uses within the cache lifetime already pay off. With a write price of 2.0 it takes three. These multipliers are illustrative: read your provider’s price list."]],
  ["Shared GPUs", ["An idle GPU still costs money. Allocate busy time to tenants and report idle capacity separately, with an owner.", "Busy seconds are a rough measure when batched requests share the hardware. State the rule you use."]],
  ["Budgets before spend", ["A ledger reports after the fact. To cap spend, reserve the maximum cost atomically before the call and settle afterwards, or concurrent requests all pass the same check."]],
  ["Cost per successful task in practice", ["Numerator: every attempt — model calls, retrieval, rerank, retries, abandoned streams. Denominator: outcomes under the family’s versioned definition of success.", "Slice per tenant and family; call out the p99 tenant. The average tenant is where cross-subsidy hides, and cross-subsidy is where pricing goes wrong."]],
  ["Showback before chargeback", ["Publish monthly per-team and per-tenant reports before anyone is billed: the behavioral change arrives with the report, and the billing integration stops being a political event.", "Every report line has an owner’s name next to it; ownerless spend is nobody’s cost problem until it is everyone’s invoice problem."]],
  ["Pricing committed tiers", ["The floor is priced from the capacity you must hold idle for the commitment — reservation math from the inference chapter — plus the tenant’s measured p99 shapes, not their average.", "Burst above the floor prices from marginal cost. The ledger validates monthly whether the floor matches reality."]],
];
export const grids: Grid[] = [
  { title: "Cost levers", head: ["Lever", "Saves", "Costs", "Breaks when"], rows: [
    ["Shorter context", "Input tokens", "Selection work", "Needed facts are cut"],
    ["Prompt caching", "Repeated prefix", "Write premium", "Little reuse before expiry"],
    ["Smaller model", "Price per token", "Evaluation effort", "Cost per success rises"],
    ["Batch processing", "Unit price, where offered", "Delay", "Users are waiting"],
    ["Self-hosting", "Cost at high steady load", "Operations and idle GPUs", "Demand is low or spiky"]] },
  { title: "Threat model", head: ["Threat", "Control", "Residual risk"], rows: [
    ["Denial of wallet", "Reservations, quotas, step caps", "Many accounts"],
    ["Stolen API key", "Server side secrets, rotation, spend alert", "Spend before detection"],
    ["Charged to the wrong tenant", "Tenant from session, append-only ledger", "Instrumentation bug"]] },
  { title: "Failure runbook", head: ["Symptom", "Detect", "Contain", "Recover"], rows: [
    ["Spend spike", "Rate per tenant", "Throttle", "Fix loop or prompt change"],
    ["Ledger below invoice", "Monthly reconciliation", "Freeze chargeback", "Replay events"],
    ["Cache savings vanish", "Cached token share", "Roll back prompt", "Keep the prefix stable"]] },
  { title: "Finance review agenda", head: ["Agenda item", "Source", "Output"], rows: [
    ["Ledger-to-invoice reconciliation", "Usage ledger", "Drift findings with owners"],
    ["Unit economics per tenant and family", "Ledger query", "p99 tenant called out"],
    ["Budget ceilings review", "Admission config", "Negotiated changes, versioned"],
    ["Optimization progress", "Ranked levers report", "Measured savings per bundle"],
    ["Host-vs-own re-run", "Break-even calculator", "Quarterly decision record"]] },
];
