import type { Grid } from "@/components/grids";
export const rollout = `stateDiagram-v2
  [*] --> validated: schema and release gate pass
  validated --> canary: publish version
  canary --> live: online signals hold
  canary --> previous: signals regress
  live --> previous: rollback pointer
  previous --> [*]`;
export const depth: [string, string[]][] = [
  ["Configuration is a release", ["A prompt, model id or routing rule can change behavior as much as code. Version them together, validate before publishing and roll back with one pointer.", "The data plane keeps the last valid configuration when the control plane is unreachable. It must not fall back to permissive defaults."]],
  ["Routing order", ["Apply hard constraints first (tenant, region, data policy), then capability, then health, then cost. A cheaper route never overrides a constraint.", "Assign canaries by a stable hash of the tenant, so one customer does not flip between behaviors."]],
  ["Deadlines and fallback", ["Set one deadline for the request and give each attempt what remains. Two independent 2 s attempts can use 4 s.", "For illustration, if the primary fails 1% of the time and the secondary 1%, both fail 0.01% only when failures are independent. A shared region or shared invalid input breaks that."]],
  ["Structured output", ["Provider schema features improve the shape of output. They do not show that values are correct or permitted, so validate and authorize afterwards."]],
];
export const grids: Grid[] = [
  { title: "Routing alternatives", head: ["Router", "Choose when", "Cost and latency", "Breaks when"], rows: [
    ["Static mapping", "Task type is known", "None added", "Tasks blur"],
    ["Rules", "Constraints and clear signals", "Negligible", "Rules multiply"],
    ["Classifier model", "Free text, stable labels", "Small added call", "Traffic drifts"],
    ["Cascade: small then large", "Failures are detectable by code", "Two calls on escalation", "Confident wrong answers pass"],
    ["Gateway product", "Many teams and providers", "Extra hop to operate", "It becomes a single point of failure"]] },
  { title: "Threat model", head: ["Threat", "Control", "Residual risk"], rows: [
    ["Unauthorized config change", "Review, least privilege, audit log", "Insider with approval rights"],
    ["Data sent to a disallowed provider", "Constraints applied to every attempt", "Wrong tenant policy"],
    ["Input steers to the costly route", "Quotas and spend caps", "Abuse within quota"],
    ["Provider key leak", "Secret manager, rotation, server side only", "Window before detection"]] },
  { title: "Failure runbook", head: ["Symptom", "Detect", "Contain", "Recover"], rows: [
    ["Provider outage", "Breaker open, error rate", "Fallback or human queue", "Probe, then restore"],
    ["Bad config", "Canary signals", "Roll back pointer", "Add a validation rule"],
    ["Fallback overload", "Secondary latency and limits", "Shed low priority work", "Reserve capacity"]] },
];
