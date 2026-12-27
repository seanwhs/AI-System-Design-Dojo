export const HEAD = ["Comparison", "Pick the first when", "Pick the second when", "Boundary to measure", "Failure modes", "Scaling, cost and operations"];
export const ROWS: string[][] = [
  ["RAG vs fine-tuning", "Facts change or need citations", "Behavior or format must change", "Quality gain per unit of effort", "Bad retrieval; stale or forgetful model", "Index upkeep vs training and re-evaluation"],
  ["Dense or sparse vs hybrid retrieval", "One query style dominates", "Queries mix exact terms and paraphrase", "Recall@k by query type", "Missed identifiers; index drift", "Hybrid runs two indexes"],
  ["Prefix vs semantic cache", "Prompts share an exact beginning", "Questions repeat in other words", "Hit rate and wrong-hit rate", "No reuse; wrong or cross-tenant answer", "Semantic adds lookup and invalidation work"],
  ["Cross-encoder vs LLM reranking", "Tight latency and high volume", "Complex criteria, low volume", "Ranking gain against latency", "Domain mismatch; inconsistent order", "LLM cost grows with candidate tokens"],
  ["Stateless retry vs durable execution", "Short, safe, repeatable calls", "Long runs with side effects", "Cost of losing progress", "Duplicate effects; non-idempotent activities", "Durable needs a platform"],
  ["Single vs multi-agent", "Steps share context", "Work separates cleanly", "Tokens and success per task", "Context bloat; lost handoffs", "Coordination adds calls and debugging"],
  ["DAG vs autonomous loop", "Path is known", "Path depends on findings", "Share of tasks a fixed path solves", "Missing branch; runaway loop", "Loops have variable cost"],
  ["Hosted vs self-hosted inference", "Low or spiky load", "High steady load or data constraints", "Cost per month at equal quality", "Provider limits; idle or failed GPUs", "Self-hosting needs an on-call team"],
  ["Full precision vs quantization", "Quality margin is thin", "Memory or throughput limits", "Quality gate result and speed", "Subtle quality loss", "Smaller weights can free room for KV cache"],
  ["Tensor vs pipeline parallelism", "Latency matters and links are fast", "Depth must span devices and load is steady", "Latency and stage utilization", "Communication stalls; pipeline bubbles", "Both add failure domains"],
  ["Synchronous vs asynchronous", "A user waits for a short result", "Work is long or bursty", "p95 duration against client timeout", "Timeouts; lost or duplicate jobs", "Async adds queue and status handling"],
  ["Central vs decentralized orchestration", "Audit and control matter", "Teams own independent parts", "Change coordination cost", "Bottleneck; no end-to-end view", "Decentralized needs strong tracing"],
  ["Approval tiers vs full autonomy", "Actions are reversible and scoped", "Actions are irreversible or regulated", "Escalation volume against incident rate", "Rubber stamps; blocked product", "The approval queue is a system with an SLO"],
  ["Compaction vs long context", "History is mostly noise", "Earlier tokens change the answer", "Quality on long-recall tests", "Lost decisions; fresh amnesia", "Compaction runs cost tokens too"],
  ["Shadow eval vs canary eval", "Zero user exposure matters", "Real serving behavior matters", "Slice coverage of the drift", "Blind spots; stale comparison", "Shadow doubles inference spend"],
  ["Thresholds vs intervals", "Large, balanced samples", "Small or skewed samples", "Interval width at the slices", "Flappy verdicts; hidden regressions", "Intervals need more cases, not more judges"],
];
