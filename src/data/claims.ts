/** Only claims compared with source text. "page" = full page or abstract read; "excerpt" = search result excerpt only. */
export interface Claim { module: string; claim: string; url: string; seen: "page" | "excerpt"; checked: string }
const c = (module: string, claim: string, url: string, seen: Claim["seen"] = "excerpt", checked = "2026-12-26"): Claim => ({ module, claim, url, seen, checked });
const SRE = "https://sre.google/workbook/alerting-on-slos/", VLLM = "https://arxiv.org/abs/2309.06180";
export const CLAIMS: Claim[] = [
  c("observability", "For a 99.9% SLO the recommended starting points are: page at burn rate 14.4 (1 h and 5 min) and 6 (6 h and 30 min); ticket at 1 (3 days and 6 h).", SRE, "page"),
  c("observability", "Low-traffic services can make these alerts unreliable; synthetic traffic is one remedy.", SRE, "page"),
  c("observability", "OpenTelemetry GenAI conventions are not yet stable (secondary source).", "https://dev.to/shubhampalriwala/opentelemetry-genai-semantic-conventions-what-they-cover-their-status-in-2026-and-which-tools-4nhk"),
  c("inference", "The PagedAttention authors report 2 to 4 times the throughput of the 2023 systems they compared against, at the same latency.", VLLM, "page"),
  c("inference", "TGI is in maintenance mode and its repository was archived on 21 March 2026.", "https://github.com/huggingface/text-generation-inference/blob/main/docs/source/index.md"),
  c("retrieval", "HNSW organizes vectors as a hierarchy of proximity graphs.", "https://arxiv.org/abs/1603.09320"),
  c("evals", "A study of model judges found strong agreement with human preferences on its benchmarks, and position, verbosity and self-enhancement biases.", "https://arxiv.org/abs/2306.05685"),
  c("security", "OWASP says it is unclear whether any fool-proof prevention of prompt injection exists.", "https://genai.owasp.org/llmrisk/llm01-prompt-injection/"),
  c("security", "OWASP attributes excessive agency to excessive functionality, permissions or autonomy.", "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/"),
  c("agents", "Anthropic distinguishes workflows, which follow predefined code paths, from agents.", "https://www.anthropic.com/research/building-effective-agents"),
  c("control-plane", "A circuit breaker blocks calls to a remote service for a time after failures reach a threshold.", "https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker"),
  c("idempotency", "AWS advises recording the request token and making the changes as one atomic operation.", "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/"),
  c("economics", "FinOps Foundation: generative AI unit metrics often start with cost per token and expand toward outcome measures.", "https://www.finops.org/framework/capabilities/unit-economics/"),
];
