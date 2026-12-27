import type { Grid } from "@/components/grids";
export const path = `flowchart LR
  T[Tokenize] --> A{Admit?} -- no --> R[Reject or reroute]
  A -- yes --> C{Cached prefix?} --> P[Prefill] --> D[Decode loop] --> S[Stream]
  D -- KV memory exhausted --> E[Preempt and recompute] --> D
  S -- client gone --> F[Free blocks]`;
export const depth: [string, string[]][] = [
  ["Attention and the KV cache", ["Each layer compares the new token’s query with the keys of earlier tokens, then mixes their values. Caching keys and values avoids recomputing them.", "Bytes per token = 2 × layers × KV heads × head dimension × bytes per element. With 32, 8, 128 and 2 that is 128 KiB, so 8,192 tokens take 1 GiB.", "Grouped-query attention shares KV heads across query heads, shrinking the cache."]],
  ["Prefill and decode", ["Prefill handles many tokens at once and favors compute. Decode rereads weights and cache for one token per sequence and is often bound by memory bandwidth.", "Tune them separately: time to first token mostly reflects queueing and prefill; time per output token reflects decode."]],
  ["Scaling out", ["Tensor parallelism splits each layer and communicates often. Pipeline parallelism splits layers into stages and needs enough requests to keep stages busy. Replicas are the simplest when one copy fits."]],
];
export const grids: Grid[] = [
  { title: "Serving engines (versions checked 2026-12-26; verify before production)", head: ["Engine", "Status", "Consider when", "Watch for"], rows: [
    ["vLLM", "0.36.0 on PyPI (2026-12-25)", "General GPU serving", "Very new release: pin a tested version"],
    ["SGLang", "1.0.1 on PyPI (2026-12-19)", "Many shared prefixes", "Cache benefit depends on traffic"],
    ["TensorRT-LLM", "Version not checked", "NVIDIA hardware, tuned deployments", "Build and upgrade effort"],
    ["llama.cpp", "Version not checked", "Local, CPU or edge", "Different concurrency profile"],
    ["TGI", "Maintenance mode, archived", "Existing deployments only", "Plan a migration"]] },
  { title: "Optimizations", head: ["Technique", "Helps", "Costs", "No gain when"], rows: [
    ["Prefix caching", "Prefill on repeated prefixes", "Memory, cache isolation", "Prompts differ early"],
    ["Chunked prefill", "Decode stalls", "Scheduling tuning", "Prompts are short"],
    ["Quantization", "Memory and bandwidth", "Possible quality loss", "Quality gate fails"],
    ["Speculative decoding", "Decode latency", "Draft model, extra compute", "Few drafts accepted"],
    ["Prefill/decode split", "Separate scaling", "KV transfer, more systems", "Small fleet"]] },
  { title: "Threat model", head: ["Threat", "Control", "Residual risk"], rows: [
    ["Resource exhaustion", "Token limits, queue cap, per-tenant quota", "Many valid requests"],
    ["Cache timing across tenants", "Partition prefix cache by tenant", "Lower hit rate"],
    ["Tampered weights", "Trusted source, checksum, safe format", "Compromised publisher"]] },
];
