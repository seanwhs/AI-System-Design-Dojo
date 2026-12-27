import type { Grid } from "@/components/grids";
export const trace = `sequenceDiagram
  participant A as API
  participant R as Retrieval
  participant M as Model
  participant T as Tool
  A->>R: span: retrieval (index version)
  A->>M: span: chat (model, tokens)
  A->>T: span: execute tool (receipt id)
  T--xA: timeout
  A->>A: mark unknown, keep trace id
  A->>T: reconcile by key`;
export const depth: [string, string[]][] = [
  ["Tracing", ["One trace per request, one span per retrieval, model call and tool call. Carry the trace context through queues, or asynchronous work becomes orphaned.", "OpenTelemetry’s GenAI conventions are still marked Development, so attribute names can change. Pin versions and map them in one place."]],
  ["The arithmetic of burn rate", ["With a 99.9% SLO the budget is 0.1%. A 2% error ratio burns at 20 times the sustainable rate and would spend a 30 day budget in 36 hours.", "Burning at 14.4 for one hour spends 2% of a 30 day budget."]],
  ["Sampling and cardinality", ["Keep every error and unknown outcome and sample routine traces. Deciding after completion needs buffering.", "Tenant and request ids belong in traces and logs. As metric labels they multiply time series."]],
  ["The decision-span schema", ["Required attributes enforced at construction: bundle versions, retrieval profile, policy verdicts, tokens, cache status, outcome. A span missing its bundle version fails the build check.", "Cardinality is curated: tenant, bundle and policy dimensions explode fast, and “just add a label” is a capacity decision like any other."]],
  ["Quality SLIs and synthetic traffic", ["Sampled scores per slice, citation resolvability, refusal mix, wrong-hit rate — each with a target, a budget and burn-rate alerts. Low-traffic slices get synthetic probes so their SLOs stay measurable.", "Keep every refusal and budget event; sample bulk success. The interesting tail is where the alerts live."]],
  ["The drill calendar", ["Quarterly game days inject real conditions: bundle regression, cache poisoning, provider brownout. Measure alert-to-mitigation time; let the postmortem update the runbook.", "Detection that has not been drilled is a hypothesis about software and humans simultaneously — both halves need the rehearsal."]],
];
export const grids: Grid[] = [
  { title: "Alert alternatives", head: ["Alert on", "Strength", "Weakness"], rows: [
    ["Static error threshold", "Simple", "Noisy or slow"],
    ["Single-window burn rate", "Tied to the SLO", "Stays on after recovery or misses slow burns"],
    ["Multiwindow burn rate", "Fast and slow failures", "Unreliable at very low traffic"],
    ["Synthetic probes", "Works without traffic", "Covers only what you script"],
    ["Quality sampling", "Sees wrong answers", "Delayed and costly"]] },
  { title: "Threat model", head: ["Threat", "Control", "Residual risk"], rows: [
    ["Sensitive data in telemetry", "Field allow-list, value checks, retention", "Secrets in free text fields"],
    ["Cross-tenant trace access", "Tenant-scoped queries, access audit", "Operator misuse"],
    ["Forged or injected log lines", "Structured fields, no string building", "Compromised emitter"]] },
  { title: "Failure runbook", head: ["Symptom", "Detect", "Contain", "Recover"], rows: [
    ["Telemetry gap", "No-data alert, heartbeat", "Use probes and receipts", "Restore pipeline, note blind window"],
    ["Cost spike", "Tokens per successful task", "Cap or route", "Find the prompt or loop change"],
    ["Quality drop, no errors", "Sampled grading per tenant", "Roll back versions", "Add cases to evaluation"]] },
  { title: "Drill catalog", head: ["Drill", "Injects", "Measures"], rows: [
    ["Bundle regression", "Bad bundle at small canary", "Score-sample time to alert"],
    ["Cache poisoning", "Poisoned entry in sandbox tenant", "Wrong-hit detection; partition integrity"],
    ["Provider brownout", "Synthetic failures at the adapter", "Breaker and fallback path; typed refusals"],
    ["Overload", "Traffic above admission ceiling", "Ladder steps; refusal honesty; goodput"],
    ["Telemetry gap", "Pipeline outage", "No-data alerts; blind-window handling"]] },
];
