export const evidence = `FICTIONAL SCENARIO. All figures are illustrative.
turn 4    user     "We're on the Pro plan."
turn 31   user     "Correction: we downgraded to Free last week."
turn 58   summary  "Customer is on Pro; asked about limits."
turn 80   agent    "As a Pro customer you can use priority export."
billing   plan=free
context   turns 1-60 replaced by one summary at turn 58; no sources kept
metrics   error_rate 0%   csat_prompted 4.4   repeat_contacts up`;
export const steps: [string, string[], number, string][] = [
  ["Detection: what proves the fault?", ["The satisfaction score", "The answer disagrees with the billing record", "The 0% error rate"], 1, "An independent record shows the claim is false."],
  ["Severity?", ["High if the agent acts on plan status, so check which actions used it", "None: it is only wording", "Critical: shut down all support"], 0, "Impact depends on what was done with the wrong fact."],
  ["Containment?", ["Delete all conversations", "Tell the model to remember better", "Read entitlements from billing for every plan-dependent answer or action"], 2, "The system of record takes authority away from the summary."],
  ["Mitigation for this session?", ["Rebuild context from reconciled facts and state the correction", "Append another summary", "Increase the context window"], 0, "Appending keeps both claims in play."],
  ["Recovery?", ["Trust the newest text", "Re-derive memory from the original turns and records, then review affected actions", "Wait for the session to end"], 1, "A summary cannot be repaired from itself."],
  ["Root cause?", ["Lossy compaction without provenance or precedence", "The customer changed their mind", "Temperature too high"], 0, "The correction existed and the pipeline dropped it."],
  ["Prevention?", ["Longer summaries", "Structured facts with source and turn, reconciled in code", "Ask the user to repeat facts"], 1, "Precedence becomes testable."],
  ["Verification?", ["Spot-read a few chats", "Ask the model whether it contradicts itself", "Replay sessions with planted corrections and assert the final fact"], 2, "This tests the trajectory, not one reply."],
];
export const postmortem: [string, string][] = [
  ["Before", "Context: a summary saying Pro, plus recent turns. The correction is gone."],
  ["After", "Context: plan=free (system record, turn 58 lookup); note that the user earlier said Pro, then corrected it; recent turns."],
  ["Evaluation and drift", "Replay long sessions with planted corrections. Track answers that disagree with records by session length."],
  ["Invariants", "Every fact has a source and turn. A model summary never overrides a user or record. Plan-dependent actions read the record."],
  ["Verification command", "npx vitest run src/lib/memory.test.ts"],
];
export const diagrams = [`flowchart LR
  T[Original turns] --> X[Extract facts with source] --> R[Reconcile]
  B[(Billing record)] --> R
  R --> C[Context] --> A[Answer]
  R -. dispute .-> H[Human or confirmation]
  B -. unavailable .-> N[Withhold plan-dependent action]`];
