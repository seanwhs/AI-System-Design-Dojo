export const evidence = `FICTIONAL SCENARIO. All figures are illustrative.
Day 0 09:00  bundle support-answerer@31 deployed (canary 5% -> 100% same day; eval gate passed)
Day 1 14:20  score sample: long-conversation slice 4.2 -> 3.1 (small slice, no alert configured)
Day 2 11:05  support: "answers contradict earlier agreements in long tickets" (3 tickets)
Day 3 16:40  support: 9 more tickets, all conversations > 20 turns
Day 4 10:00  error rate 0.0%, p95 latency normal, spend normal
Day 4 10:30  engineering reproduces: compaction change in @31 drops earlier corrections
metrics      gate: 200-case slice, no long-conversation cases
spans        bundle@31 on every degraded answer; retrieval profile unchanged
config       { "compaction": "summary-v2", "memoryAuthority": null }`;
// [question, options, index of the best option, explanation]
export const steps: [string, string[], number, string][] = [
  ["Detection: which signal finally caught it?", ["The eval gate", "The production score sample", "Support ticket volume"], 1, "The gate passed because its slice had no long-conversation cases. The sampled production score moved first; support confirmed."],
  ["Why did the gate miss it?", ["Judges were miscalibrated", "The gate’s slices did not include long conversations", "The gate was skipped"], 1, "Coverage, not calibration: 200 cases with no slice for the traffic shape that broke. Slice gaps are gate gaps."],
  ["Severity?", ["Low: error rate is zero", "Medium: tone complaints", "High: wrong decisions are being served as correct"], 2, "Answers that contradict agreed decisions are correctness failures wearing a 200."],
  ["First containment?", ["Roll back the bundle pointer", "Patch the prompt to repeat corrections", "Disable compaction fleet-wide"], 0, "The pointer rollback is the rehearsed lever: minutes, reversible, no deploy. It restores @30 behavior immediately."],
  ["Confirm the hypothesis before fixing forward?", ["Ship the prompt patch now", "Bisect with spans: which bundle served the degraded answers", "Ask the model to explain"], 1, "Span bundle-history shows @31 on every degraded answer and @30 healthy on the same slice — the diff is the evidence."],
  ["Root cause?", ["The model got worse", "Compaction v2 drops corrections: lossy transform without tests", "The retrieval index is stale"], 1, "The change survived the gate because the gate never measured long conversations. The transform had no contract test."],
  ["Prevention?", ["Longer system prompt", "Golden cases for long conversations + compaction tests that assert decisions survive + score-sample alert on the slice", "Revert compaction forever"], 1, "The gate learns the slice; the transform gets the test the retrieval chapter prescribes for summaries with provenance."],
  ["Verify?", ["Watch support volume", "Re-run the gate on the new golden cases and the drill in staging", "Trust the rollback"], 1, "Fix-forward ships through the widened gate; the drill reproduces the original failure and shows it contained."],
];
export const postmortem: [string, string][] = [
  ["Timeline", "Day 0 deploy. Day 1 score-sample movement (unmonitored). Day 2–3 support tickets. Day 4 reproduction, pointer rollback, and the fix-forward plan."],
  ["Silent failure", "HTTP 200 throughout. Dashboards stayed green for four days because the only signal that moved was a score sample nobody alerted on."],
  ["Blast radius", "Long conversations across all tenants; every answer that relied on a correction older than the compaction horizon."],
  ["Corrective actions", "Golden cases for long conversations (slice added to gate); compaction contract tests (decisions survive, provenance kept); score-sample burn alert on every gate slice; authority ordering made explicit in memory code."],
  ["Verify", "Reproduced in staging with the drill; fix-forward passed the widened gate; the score-sample alert now fires within hours, not days."],
];
export const diagrams = [`flowchart LR
  D[Deploy @31] --> G{Gate: 200 cases}
  G -- pass (no long-conversation slice) --> P[100 percent traffic]
  P --> S[Score sample: long slice drops]
  S -- no alert configured --> T[Support tickets day 2-3]
  T --> R[Reproduce and bisect by span]
  R --> RB[Pointer rollback to @30]
  RB --> F[Fix-forward through widened gate]`, `sequenceDiagram
  participant U as User (turn 25)
  participant C as Compaction v2
  participant M as Model
  U->>C: conversation history
  Note over C: correction from turn 8 summarized away
  C->>M: compacted context (correction lost)
  M-->>U: contradicts the agreed plan
  Note over M: HTTP 200, dashboards green`];
