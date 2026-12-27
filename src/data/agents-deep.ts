import type { Grid } from "@/components/grids";
export const recovery = `sequenceDiagram
  participant L as Loop
  participant C as Checkpoint
  participant G as Gateway
  L->>C: save pending action (step 2)
  L->>G: execute with key run:2
  G-->>L: receipt
  Note over L: crash before saving receipt
  L->>C: resume, load pending action
  L->>G: same key run:2
  G-->>L: stored receipt, tool not run again`;
export const depth: [string, string[]][] = [
  ["The loop as a state machine", ["State is data: run id, step, spend, past calls, observations and at most one pending action. Anything not in it is lost on a crash.", "Each transition is decided by code. The model fills only one slot: which action to propose next.", "The order is plan, checkpoint, authorize, approve, execute, checkpoint. Authorization runs again on resume, because permissions may have changed."]],
  ["Why cost grows faster than steps", ["If history is resent, input tokens are steps × base + growth × steps × (steps − 1) / 2. With base 2,000 and growth 1,000, 8 steps use 44,000 tokens and 16 steps use 152,000.", "Compaction cuts this but can drop corrections: see the contradiction drill. Keep facts with provenance, not only prose summaries."]],
  ["Delivery guarantees", ["A checkpoint plus an idempotency key gives at-least-once execution with deduplication. It is not exactly-once: a crash between the tool’s effect and the gateway’s record leaves the outcome unknown."]],
  ["Handoff design", ["Sub-agents return typed artifacts with receipts, not prose for the parent to re-parse with hope. Handoff tokens are budgeted like everything else.", "Cross-agent decision spans make the handoff traceable; the coordination tax is visible in the ledger, and the split must re-earn its place at the gate."]],
  ["Evaluating trajectories, not just answers", ["A right answer through an unsafe path is a failure: grade the chosen tools, the arguments, the forbidden actions that did not happen, plus the final state.", "The trajectory rubric is versioned with the answer rubric; both live in the gate."]],
  ["Compaction with tests", ["Compaction is a lossy transform: decisions and constraints survive with provenance, chatter does not. Test it — the compacted state must still pass the task’s checks.", "The contradiction drill is the case study of compaction without authority ordering losing to an older chunk."]],
];
export const grids: Grid[] = [
  { title: "Alternatives", head: ["Design", "Choose when", "Cost and latency", "Breaks when"], rows: [
    ["Deterministic code", "Rules are complete", "Lowest", "Input is open-ended"],
    ["Fixed workflow with model steps", "Path is known, content varies", "Predictable", "Paths multiply"],
    ["Single bounded agent", "Steps depend on findings", "Variable, grows with history", "Success cannot be checked"],
    ["Supervisor and workers", "Separate context or permissions", "Highest", "Shared state conflicts"],
    ["Durable workflow engine", "Runs wait hours or survive deploys", "Extra platform to operate", "Activities are not idempotent"]] },
  { title: "Threat model", head: ["Threat", "Entry point", "Control", "Residual risk"], rows: [
    ["Excess permissions", "Broad service account", "Caller’s own scopes, narrow tools", "User’s own access is misused"],
    ["Injected instructions", "Tool output", "Policy in code, approve tainted writes", "Harmful reads or answers"],
    ["Approval deception", "Model-written summary", "Show actual tool and arguments", "Careless approval"],
    ["Denial of wallet", "Looping or huge tasks", "Step, spend and rate limits", "Many users within limits"],
    ["State tampering", "Writable checkpoint", "Restrict writes, verify owner and version", "Compromised runtime"]] },
  { title: "Failure runbook", head: ["Symptom", "Detect", "Contain", "Recover"], rows: [
    ["Loop or drift", "Steps and spend per run", "Stop the run", "Add the case to evaluation"],
    ["Unknown tool outcome", "Gateway status", "Do not re-run", "Reconcile by key"],
    ["Claimed but not done", "Receipts against answer", "Withhold answer", "Correct and notify"],
    ["Bad release", "Trajectory regression gate", "Disable tools", "Roll back prompt and model"]] },
  { title: "Bounds taxonomy", head: ["Bound", "Caps", "Typed stop result"], rows: [
    ["Step count", "Zombie loops", "Partial result and gaps listed"],
    ["Token budget", "Cost explosion", "Compaction report attached"],
    ["Wall clock", "Stuck waits", "State for human resume"],
    ["Spend", "Everything combined", "Receipt with spend so far"],
    ["Escalation rate", "Reviewer flood", "Bounds review ticket"]] },
];
