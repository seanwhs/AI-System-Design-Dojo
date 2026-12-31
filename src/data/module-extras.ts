/** Per-module extras used by the hall pages: python mirror, runnable code
 *  file, reading list, and the deep extra diagram key. */

export interface ModuleExtra {
  pythonTitle: string;
  pyFile: string;
  codeTitle: string;
  codeFile: string;
  promptTitle: string;
  reading: [string, string][];
  /** key of the extra diagram exported from <id>-deep.ts (or "extraDiagrams" on base) */
  extraDiagram: string;
}

export const MODULE_EXTRAS: Record<string, ModuleExtra> = {
  "control-plane": {
    pythonTitle: "Python: routing, canary and validation", pyFile: "examples/control_plane.py",
    codeTitle: "Code", codeFile: "src/lib/router.ts", promptTitle: "Classifier prompt (not a security boundary)",
    reading: [["Microsoft: Circuit Breaker pattern", "https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker"]],
    extraDiagram: "rollout",
  },
  retrieval: {
    pythonTitle: "Python: hybrid search end to end", pyFile: "examples/retrieval.py",
    codeTitle: "Code", codeFile: "src/lib/retrieval.ts", promptTitle: "Answer prompt",
    reading: [
      ["Cormack, Clarke and Büttcher, reciprocal rank fusion (SIGIR 2009)", "https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf"],
      ["Malkov and Yashunin, HNSW", "https://arxiv.org/abs/1603.09320"],
    ],
    extraDiagram: "",
  },
  agents: {
    pythonTitle: "Python: bounded loop", pyFile: "examples/agent.py",
    codeTitle: "Code", codeFile: "src/lib/agent.ts", promptTitle: "Answer prompt",
    reading: [
      ["Anthropic: Building effective agents (2024)", "https://www.anthropic.com/research/building-effective-agents"],
      ["OWASP LLM06:2025 Excessive Agency", "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/"],
    ],
    extraDiagram: "recovery",
  },
  idempotency: {
    pythonTitle: "Python: the claim store", pyFile: "examples/claim.py",
    codeTitle: "Code", codeFile: "src/lib/idempotency.ts", promptTitle: "Answer prompt",
    reading: [
      ["Stripe: idempotent requests", "https://docs.stripe.com/api/idempotent_requests"],
      ["AWS Builders' Library: safe retries", "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/"],
    ],
    extraDiagram: "extraDiagrams",
  },
  inference: {
    pythonTitle: "Python: sizing and batching", pyFile: "examples/inference.py",
    codeTitle: "Code", codeFile: "src/lib/scheduler.ts", promptTitle: "Answer prompt",
    reading: [
      ["Kwon et al., PagedAttention and vLLM (2023)", "https://arxiv.org/abs/2309.06180"],
      ["Zheng et al., SGLang and RadixAttention", "https://arxiv.org/abs/2312.07104"],
      ["TGI maintenance notice", "https://github.com/huggingface/text-generation-inference/blob/main/docs/source/index.md"],
    ],
    extraDiagram: "path",
  },
  evals: {
    pythonTitle: "Python: intervals, paired test, ranking and calibration", pyFile: "examples/evals.py",
    codeTitle: "Code", codeFile: "src/lib/evals.ts", promptTitle: "Answer prompt",
    reading: [["Zheng et al., Judging LLM-as-a-Judge (2023)", "https://arxiv.org/abs/2306.05685"]],
    extraDiagram: "loop",
  },
  security: {
    pythonTitle: "Python: controls tested against the attacks", pyFile: "examples/security.py",
    codeTitle: "Code", codeFile: "src/lib/policy.ts", promptTitle: "Answer prompt",
    reading: [
      ["OWASP LLM01:2025 Prompt Injection", "https://genai.owasp.org/llmrisk/llm01-prompt-injection/"],
      ["OWASP LLM06:2025 Excessive Agency", "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/"],
    ],
    extraDiagram: "attack",
  },
  economics: {
    pythonTitle: "Python: cache, GPU allocation, cost per success", pyFile: "examples/economics.py",
    codeTitle: "Code", codeFile: "src/lib/ledger.ts", promptTitle: "Answer prompt",
    reading: [["FinOps Foundation: Unit Economics", "https://www.finops.org/framework/capabilities/unit-economics/"]],
    extraDiagram: "guard",
  },
  observability: {
    pythonTitle: "Python: alerts and span attributes", pyFile: "examples/observability.py",
    codeTitle: "Code", codeFile: "src/lib/slo.ts", promptTitle: "Answer prompt",
    reading: [
      ["Google SRE Workbook: Alerting on SLOs", "https://sre.google/workbook/alerting-on-slos/"],
      ["Status of the GenAI conventions (secondary source, 2026)", "https://dev.to/shubhampalriwala/opentelemetry-genai-semantic-conventions-what-they-cover-their-status-in-2026-and-which-tools-4nhk"],
    ],
    extraDiagram: "trace",
  },
};
