export const evidence = `FICTIONAL SCENARIO. All figures are illustrative.
02:14:00 alert  orders-db replica lag 340s
02:14:05 agent  tool=rebuild_replica target=db-2
02:14:35 agent  timeout after 30s, retrying
02:15:06 agent  timeout after 30s, retrying
02:15:40 agent  summary="Rebuild has not started yet. Trying again."

metrics   agent_error_rate 0.0%   gateway_p95 41ms   rebuild_requests 1/min
db audit  02:14:05 wipe db-2 started
          02:14:35 wipe db-2 restarted (progress discarded)
          02:15:06 wipe db-2 restarted (progress discarded)
config    { "toolTimeoutMs": 30000, "maxSteps": null, "idempotencyKey": null }`;
// [question, options, index of the best option, explanation]
export const steps: [string, string[], number, string][] = [
  ["Detection: which signal do you trust?", ["The agent's summary", "The database audit log", "The 0.0% error rate"], 1, "The target system records effects. The agent only knows it stopped waiting, and its error metric ignores timeouts."],
  ["Severity?", ["Low: no errors are reported", "Medium: one replica is slow", "High: a destructive action is repeating"], 2, "Repeated destructive work with no stop condition can spread to capacity and failover."],
  ["Containment: what first?", ["Disable the mutating tool at the gateway", "Edit the prompt to say do not retry", "Raise the timeout to 10 minutes"], 0, "A deterministic switch stops the effect now. A prompt is not a control."],
  ["Mitigation: db-2 is half wiped. What next?", ["Send one more rebuild", "Let the running rebuild finish and keep db-2 out of rotation", "Return db-2 to rotation"], 1, "Another call discards progress again. Serving from a partial replica returns wrong data."],
  ["Recovery: when is db-2 healthy?", ["When the agent says so", "When the process is up", "When lag and data checks pass independently"], 2, "Health must come from measurements outside the agent."],
  ["Root cause?", ["Unbounded, unkeyed retry of an unknown outcome", "The model is too small", "The database is slow"], 0, "Slowness was the trigger. The design turned it into repeated destruction."],
  ["Prevention?", ["A longer system prompt", "Persisted operation key, step cap, approval for destructive tools", "A second agent to watch the first"], 1, "These are enforced by code, whatever the model says."],
  ["Verification?", ["Watch production for a week", "Ask the agent to confirm the fix", "Inject a lost response and assert exactly one effect"], 2, "The failure has to be reproduced and shown not to recur."],
];
export const postmortem: [string, string][] = [
  ["Timeline", "02:14 alert and first rebuild. 02:14:35 and 02:15:06 repeats, each discarding progress."],
  ["Silent failure", "Dashboards stayed green: timeouts were not counted and the agent reported that nothing had started."],
  ["Blast radius and cost", "One replica unavailable and reduced failover capacity. Cost grows with every repeat: tool work plus model calls."],
  ["Corrective actions", "Gateway with keys and unknown state; human approval for destructive tools; maxSteps 10; circuit breaker after one unknown outcome on a tool; alert on repeated effects per target."],
  ["Verify", "Run: npm test. The naive agent test shows 4 effects; the gateway timeout test shows 1 run."],
];
export const state = `stateDiagram-v2
  [*] --> approval
  approval --> running: approved
  approval --> escalated: rejected
  running --> verifying: receipt
  running --> unknown: timeout
  unknown --> verifying: found by key
  unknown --> escalated: not found
  verifying --> [*]: checks pass
  verifying --> escalated: checks fail`;
