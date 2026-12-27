export const evidence = `FICTIONAL SCENARIO. All figures are illustrative.
18:02  launch announcement for a tenant feature (planned traffic: 2x)
18:04  p95 TTFT 0.9s -> 6.5s; queue depth 40 -> 2,100 and rising
18:06  clients time out at 30s and retry; effective load 3.5x
18:08  provider 429s; gateway forwards them as 500s (no retry hint)
18:11  batch backfill lane shares the same queue and slows chat further
18:15  memory pressure: KV blocks exhausted, engine preempts long streams
18:20  on-call: no runbook entry for overload; dashboards show "0% errors"
metrics  rejection rate 0% (nothing was ever refused), goodput near zero
logs     "admission: allow (default)" on every request
config   { "maxQueueDepth": null, "classes": false, "retryHint": "none" }`;
// [question, options, index of the best option, explanation]
export const steps: [string, string[], number, string][] = [
  ["Detection: what tells you the system is dying?", ["Error rate", "p95 TTFT and queue depth", "Spend"], 1, "Errors are zero — requests are queued, not failing. The queue is the incident."],
  ["What made it worse at 18:06?", ["The launch itself", "Client retries amplifying the queue", "A model upgrade"], 1, "Timed-out clients retry while the original work still runs: amplification converts 2x into 3.5x."],
  ["First containment?", ["Add more GPUs", "Reject batch and cap the queue with typed 429s", "Restart the gateway"], 1, "The ladder starts with shedding batch and refusing early. GPUs arrive in minutes-to-hours; the queue grows in seconds."],
  ["The 429s are being forwarded as 500s. Why does that matter?", ["It is cosmetic", "Clients cannot distinguish retryable refusals from failures, so they retry without a hint", "Nothing: clients retry anyway"], 1, "Typed refusals with a computed retry hint let clients back off honestly; opaque 500s feed the storm."],
  ["Interactive chat is degrading because batch shares its queue. Fix?", ["Bigger queue", "Separate classes: interactive floor, batch preemptable", "Pause chat"], 1, "Class separation is the design (ADR-0008): batch is the shock absorber that yields, never the co-tenant that starves."],
  ["KV blocks are exhausted and long streams are preempted. Root cause?", ["Not enough memory", "Admission admits on arrival, not on projected block cost from ceilings", "The engine is buggy"], 1, "Projection from prompt + max-output ceilings is the admission contract; admitting without it is how one 100k prompt evicts a fleet."],
  ["Root cause (one sentence)?", ["A traffic spike", "No admission control: unbounded queue, no classes, no ceilings, amplifying retries", "Under-provisioned fleet"], 1, "The spike is weather. The outage is the missing designed refusal."],
  ["Prevention?", ["Autoscale faster", "Admission with projection, class queues, typed refusals with retry hints, overload ladder drilled", "Ask clients to stop retrying"], 1, "Every piece exists in the inference chapter; the drill rehearses the ladder so the first real overload is a designed event."],
];
export const postmortem: [string, string][] = [
  ["Timeline", "18:02 launch. 18:04 queue collapse begins. 18:08 opaque 500s feed retries. 18:11 batch starves chat. 18:15 preemptions. 18:20 manual shedding begins without a runbook."],
  ["Silent failure", "Zero refusals and zero errors while goodput was near nil: every dashboard except queue depth lied politely."],
  ["Blast radius", "All classes: interactive chat degraded, batch late, agent loops timed out and re-fired tool calls (the idempotency chapter’s keys kept the effects single)."],
  ["Corrective actions", "Admission gateway with block projection from ceilings; class queues with floors and bursts; typed 429 with computed retry hints; client SDK honors retry-after; overload ladder documented and drilled; goodput dashboard replaces queue depth as the headline."],
  ["Verify", "Load test to the ceiling in staging: refusals start before the queue, batch yields first, interactive holds p95 TTFT; the ladder drill runs quarterly."],
];
export const diagrams = [`flowchart LR
  L[Launch: 2x traffic] --> Q[(Unbounded queue)]
  C[Clients time out and retry] --> Q
  Q --> E[Blocks exhausted]
  E --> P[Preemption of streams]
  Q --> B[Batch starves chat]
  P --> G["Goodput near zero — 0% errors, 0% refusals"]`, `stateDiagram-v2
  [*] --> healthy
  healthy --> saturating: load above projection
  saturating --> shedding: ladder step 1, batch yields
  shedding --> protecting: steps 2-3, ceilings and optional features
  protecting --> paging: step 4, page humans
  shedding --> healthy: load recedes
  protecting --> healthy: load recedes
  paging --> healthy: incident resolved`];
