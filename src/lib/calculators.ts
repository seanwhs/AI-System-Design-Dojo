export type Values = Record<string, number>;
export interface Calc { title: string; unit?: string; check?(v: Values): string | null; fields: [key: string, label: string, initial: number][]; formula: string[]; notes: string; run(v: Values): { steps: [string, number][]; total: number } }
const n = (v: Values, k: string) => v[k] ?? 0;
export function validate(c: Calc, v: Values): string | null {
  for (const [k, label] of c.fields) {
    const x = v[k];
    if (x === undefined || !Number.isFinite(x) || x < 0) return `${label} must be zero or more`;
    if (label.endsWith("(%)") && x > 100) return `${label} cannot exceed 100`;
  }
  if (c.fields.some(([k]) => k === "success") && !(n(v, "success") > 0)) return "Success rate must be above 0";
  if (c.fields.some(([k]) => k === "steps") && (!Number.isInteger(v.steps) || n(v, "steps") < 1)) return "Steps must be a whole number of at least 1";
  return c.check?.(v) ?? null;
}
const prices: Calc["fields"] = [["pin", "Price per 1M input tokens ($)", 1], ["pout", "Price per 1M output tokens ($)", 4]];
export const CALCS: Record<string, Calc> = {
  "gpu-capacity": {
    title: "GPU capacity", unit: "GPUs",
    fields: [["rps", "Peak requests per second", 10], ["output", "Output tokens per request", 500], ["tps", "Measured output tokens per second per GPU", 2000], ["util", "Target utilization (%)", 70]],
    formula: ["GPUs = ceil(rps × output / (tokens per second per GPU × utilization))"],
    notes: "Sizes decode throughput only. Check KV-cache memory, prefill load and redundancy separately, and benchmark your own workload.",
    check: (v) => (n(v, "tps") > 0 && n(v, "util") > 0 ? null : "Throughput and utilization must be above 0"),
    run(v) {
      const need = n(v, "rps") * n(v, "output"), each = n(v, "tps") * n(v, "util") / 100;
      return { steps: [["Required tokens per second", need], ["Usable tokens per second per GPU", each]], total: Math.ceil(need / each) };
    },
  },
  concurrency: {
    title: "Throughput and concurrency", unit: "requests in flight",
    fields: [["rps", "Requests per second", 10], ["seconds", "Mean seconds per request", 4], ["output", "Output tokens per request", 500]],
    formula: ["concurrency = arrival rate × mean time in system (Little’s law)"],
    notes: "A long-run average for a stable system. It does not predict bursts or queue tails.",
    run(v) { return { steps: [["Output tokens per second", n(v, "rps") * n(v, "output")]], total: n(v, "rps") * n(v, "seconds") }; },
  },
  "latency-budget": {
    title: "Latency budget", unit: "ms headroom",
    fields: [["budget", "End-to-end budget (ms)", 2000], ["network", "Network (ms)", 100], ["retrieval", "Retrieval (ms)", 250], ["ttft", "Time to first token (ms)", 500], ["tokens", "Output tokens", 100], ["pertoken", "Time per output token (ms)", 8]],
    formula: ["headroom = budget − (network + retrieval + time to first token + tokens × time per token)"],
    notes: "Assumes sequential stages. Stage p95 values do not add up to an end-to-end p95: measure that directly. Negative means over budget.",
    run(v) {
      const gen = n(v, "tokens") * n(v, "pertoken"), sum = n(v, "network") + n(v, "retrieval") + n(v, "ttft") + gen;
      return { steps: [["Generation (ms)", gen], ["Total (ms)", sum]], total: n(v, "budget") - sum };
    },
  },
  "rag-cost": {
    title: "RAG retrieval cost", unit: "$ per month",
    fields: [["requests", "Queries per month", 100000], ["qtokens", "Tokens per query", 30], ["pembed", "Price per 1M embedding tokens ($)", 0.1], ["search", "Price per 1,000 searches ($)", 0.5], ["rerank", "Price per 1,000 reranks ($)", 1], ["context", "Retrieved tokens per query", 3000], ["pin", "Price per 1M input tokens ($)", 1]],
    formula: ["total = embedding + (search price + rerank price) × queries / 1,000 + retrieved context tokens × input price"],
    notes: "Excludes document ingestion, index storage and re-embedding.",
    run(v) {
      const q = n(v, "requests"), e = q * n(v, "qtokens") * n(v, "pembed") / 1e6, s = q * (n(v, "search") + n(v, "rerank")) / 1000, c = q * n(v, "context") * n(v, "pin") / 1e6;
      return { steps: [["Embedding ($)", e], ["Search and rerank ($)", s], ["Context tokens ($)", c]], total: e + s + c };
    },
  },
  "break-even": {
    title: "Break-even: hosted API or self-hosted", unit: "requests per month",
    fields: [["fixed", "Self-hosted fixed cost per month ($)", 8000], ["api", "API cost per 1,000 requests ($)", 5], ["own", "Self-hosted variable cost per 1,000 requests ($)", 1]],
    formula: ["break-even requests = fixed cost / (API cost − variable cost) × 1,000"],
    notes: "Assumes the fixed capacity can serve that volume and quality is equivalent. Verify both.",
    check: (v) => (n(v, "api") > n(v, "own") ? null : "No break-even: the API is not more expensive per request"),
    run(v) { const d = n(v, "api") - n(v, "own"); return { steps: [["Saving per 1,000 requests ($)", d]], total: n(v, "fixed") / d * 1000 }; },
  },
  "unit-economics": {
    title: "Multi-tenant unit economics", unit: "$ margin per tenant per month",
    fields: [["revenue", "Revenue per tenant ($)", 500], ["requests", "Requests per tenant", 5000], ["cost", "Cost per 1,000 requests ($)", 20], ["shared", "Shared fixed cost per month ($)", 10000], ["tenants", "Tenants", 100]],
    formula: ["margin = revenue − requests × cost / 1,000 − shared cost / tenants"],
    notes: "An average tenant. Check your heaviest tenants separately, because they can be unprofitable when the average is not.",
    check: (v) => (n(v, "tenants") >= 1 ? null : "Tenants must be at least 1"),
    run(v) {
      const use = n(v, "requests") * n(v, "cost") / 1000, share = n(v, "shared") / n(v, "tenants");
      return { steps: [["Usage cost ($)", use], ["Shared cost per tenant ($)", share]], total: n(v, "revenue") - use - share };
    },
  },
  "token-cost": {
    title: "Token cost", unit: "$",
    fields: [["requests", "Requests per month", 100000], ["input", "Input tokens per request", 3000], ["output", "Output tokens per request", 500], ["cached", "Input served from cache (%)", 0], ...prices, ["pcache", "Price per 1M cached tokens ($)", 0.1]],
    formula: ["input cost = requests × input × ((1 − cached) × input price + cached × cache price) / 1M", "output cost = requests × output × output price / 1M"],
    notes: "Excludes cache write fees, tiered pricing, batch discounts and retries.",
    run(v) {
      const h = n(v, "cached") / 100;
      const i = n(v, "requests") * n(v, "input") * ((1 - h) * n(v, "pin") + h * n(v, "pcache")) / 1e6;
      const o = n(v, "requests") * n(v, "output") * n(v, "pout") / 1e6;
      return { steps: [["Input cost ($)", i], ["Output cost ($)", o]], total: i + o };
    },
  },
  "monthly-cost": {
    title: "Monthly infrastructure cost", unit: "$",
    fields: [["api", "Model API spend ($)", 1000], ["gpus", "GPUs running", 0], ["rate", "Price per GPU hour ($)", 2], ["hours", "Hours per month", 730], ["gb", "Storage (GB)", 100], ["gbrate", "Price per GB month ($)", 0.2], ["other", "Other services ($)", 200]],
    formula: ["total = API spend + GPUs × rate × hours + GB × GB price + other"],
    notes: "Excludes staff time, network egress and idle headroom you have not counted as GPUs.",
    run(v) {
      const g = n(v, "gpus") * n(v, "rate") * n(v, "hours"), s = n(v, "gb") * n(v, "gbrate");
      return { steps: [["GPU cost ($)", g], ["Storage cost ($)", s]], total: n(v, "api") + g + s + n(v, "other") };
    },
  },
  "agent-amplification": {
    title: "Agent step amplification (cost per successful task)", unit: "$",
    fields: [["steps", "Model calls per task", 8], ["base", "Input tokens on first call", 2000], ["growth", "Tokens added per step", 1000], ["output", "Output tokens per call", 300], ["success", "Task success rate (%)", 80], ...prices],
    formula: ["input tokens = steps × base + growth × steps × (steps − 1) / 2", "cost per success = cost per attempt / success rate"],
    notes: "Assumes history is resent in full, no caching or compaction, and failed tasks cost the same as successful ones.",
    run(v) {
      const s = n(v, "steps"), input = s * n(v, "base") + n(v, "growth") * s * (s - 1) / 2;
      const attempt = (input * n(v, "pin") + s * n(v, "output") * n(v, "pout")) / 1e6;
      return { steps: [["Input tokens per task", input], ["Cost per attempt ($)", attempt]], total: attempt / (n(v, "success") / 100) };
    },
  },
  "slo-budget": {
    title: "SLO error budget", unit: "requests of budget left",
    fields: [["slo", "Availability SLO target (%)", 99.9], ["window", "SLO window (days)", 30], ["traffic", "Requests per day", 100000], ["elapsed", "Days elapsed so far", 10], ["bad", "Failed requests so far", 500]],
    formula: ["allowed bad = requests per day × window × (1 − SLO / 100)", "burn rate = errors so far / (allowed share × days elapsed)"],
    notes: "Illustrative arithmetic, not a substitute for real SLO math: burn-rate alerting on windows is covered in the observability chapter and the SRE workbook it cites.",
    check: (v) => (n(v, "slo") > 0 && n(v, "slo") < 100 ? null : "SLO target must be strictly between 0 and 100"),
    run(v) {
      const allowed = n(v, "traffic") * n(v, "window") * (1 - n(v, "slo") / 100);
      const consumed = n(v, "bad") / allowed * 100;
      const burn = n(v, "elapsed") > 0 ? (n(v, "bad") / (allowed / n(v, "window") * n(v, "elapsed"))) : 0;
      return { steps: [["Allowed bad requests (whole window)", allowed], ["Budget consumed (%)", consumed], ["Burn rate so far (×)", burn]], total: allowed - n(v, "bad") };
    },
  },
  "context-fit": {
    title: "Context window fit", unit: "tokens of headroom",
    fields: [["context", "Model context window (tokens)", 128000], ["system", "System prompt (tokens)", 2000], ["chunks", "Retrieved chunks", 12], ["chunksize", "Tokens per chunk", 600], ["history", "Conversation history (tokens)", 4000], ["output", "Max output tokens", 1500]],
    formula: ["input = system + chunks × chunk size + history", "headroom = context − max output − input"],
    notes: "Negative headroom means truncation, dropped history or fewer chunks — decide in code which one, and let the retrieval chapter’s assembly rules choose what survives.",
    run(v) {
      const input = n(v, "system") + n(v, "chunks") * n(v, "chunksize") + n(v, "history");
      const limit = n(v, "context") - n(v, "output");
      return { steps: [["Estimated input (tokens)", input], ["Input limit for this ceiling (tokens)", limit]], total: limit - input };
    },
  },
  "cache-roi": {
    title: "Cache savings (prefix or semantic)", unit: "$ per month",
    fields: [["requests", "Requests per month", 500000], ["hit", "Cache hit rate (%)", 40], ["tokens", "Input tokens per request", 3000], ["pin", "Price per 1M input tokens ($)", 1], ["write", "Cache write premium (%)", 25], ["read", "Cached read price (% of full)", 10]],
    formula: ["baseline = requests × tokens × price", "cached = misses × tokens × price + hits × tokens × (write + read prices)"],
    notes: "Savings without the wrong-hit rate are half the story — the retrieval chapter pairs hit rate with correctness sampling. Write premiums and read discounts vary by provider; read the price list.",
    run(v) {
      const h = n(v, "hit") / 100, base = n(v, "requests") * n(v, "tokens") * n(v, "pin") / 1e6;
      const cached = n(v, "requests") * n(v, "tokens") * (h * (n(v, "write") + n(v, "read")) / 100 + (1 - h)) * n(v, "pin") / 1e6;
      return { steps: [["Baseline cost ($)", base], ["Cost with cache ($)", cached]], total: base - cached };
    },
  },
};
/** Illustrative workloads, not measurements. */
export const PROFILES: Record<string, Values> = {
  "High-volume support bot": { requests: 2000000, input: 2000, output: 250, steps: 3 },
  "Deep-research agent": { requests: 5000, input: 40000, output: 4000, steps: 30 },
  "Real-time voice or chat": { requests: 500000, input: 1500, output: 120, steps: 2 },
  "Batch extraction": { requests: 1000000, input: 6000, output: 400, steps: 1 },
  "Multi-tenant copilot": { requests: 300000, input: 8000, output: 700, steps: 8 },
};
