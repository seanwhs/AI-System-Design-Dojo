import type { Grid } from "@/components/grids";
export const loop = `flowchart LR
  P[Production samples] --> R[Redact] --> L[Human label] --> G[(Golden set)]
  G --> Dev[Development split] & H[Held-out split]
  H --> Gate{Release gate}
  Gate -- inconclusive --> M[Add cases or review by hand]
  Gate -- fail --> B[Block]`;
export const depth: [string, string[]][] = [
  ["How much can 100 cases tell you?", ["90 passes out of 100 has a 95% Wilson interval of about 82.6% to 94.5%. A 2 point change is well inside that noise.", "Compare on the same cases and look at those that changed. Three regressions and no fixes gives an exact McNemar p-value of 0.25.", "So a small gate cannot prove that there is no regression. Keep hard rules for critical cases, read every regression and grow the set where decisions are close.", "Zero failures in n independent cases still allows a failure rate of roughly 3 / n at 95% confidence."]],
  ["Evaluate each stage", ["Retrieval: recall@k for coverage, MRR or nDCG for order. Generation: faithfulness to sources and answer relevance.", "Agents: final state, chosen tools and arguments, forbidden actions, steps and cost. A right answer through an unsafe path is a failure."]],
  ["Calibrating a judge", ["Label a sample by hand without seeing judge verdicts, tune the rubric on one split and measure on another.", "Report kappa plus the false pass rate, because passing a bad answer usually costs more than failing a good one."]],
];
export const grids: Grid[] = [
  { title: "Alternatives", head: ["Method", "Best for", "Cost", "Blind spot"], rows: [
    ["Assertions", "Schemas, permissions, citations", "Lowest", "Meaning and tone"],
    ["Golden set", "Known behaviors", "Labelling upkeep", "New traffic"],
    ["Model judge", "Open-ended quality at volume", "Tokens per case", "Its own biases"],
    ["Human review", "Ambiguous or high stakes", "Highest", "Scale and consistency"],
    ["Shadow and canary", "Real traffic", "Extra infrastructure", "Rare failures"]] },
  { title: "Threat model", head: ["Threat", "Control", "Residual risk"], rows: [
    ["Answer injects the judge", "Treat as data, strict output, code checks first", "Persuasive text still sways it"],
    ["Test set leaks into prompts or training", "Held-out split, restricted access", "Indirect reuse"],
    ["Private data in golden sets", "Redaction, retention, access control", "Missed identifiers"]] },
  { title: "Failure runbook", head: ["Symptom", "Detect", "Contain", "Recover"], rows: [
    ["Gate passes, users complain", "Sampled online failures", "Roll back", "Add those cases"],
    ["Scores jump without a change", "Pinned judge and control set", "Freeze releases", "Recalibrate"],
    ["Flaky verdicts", "Repeat runs on the same input", "Require human review", "Tighten rubric or use code"]] },
];
