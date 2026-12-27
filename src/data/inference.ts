export const diagrams = [`sequenceDiagram
  participant C as Client
  participant A as Admission
  participant S as Scheduler
  participant G as GPU
  C->>A: prompt + max tokens
  alt queue full or too large
    A-->>C: reject (client backs off or reroutes)
  else accepted
    A->>S: enqueue
    loop each iteration
      S->>G: active batch
      G-->>C: one token per request
    end
    C->>S: disconnect cancels and frees blocks
  end`];
export const sections: [string, string[]][] = [
  ["Objectives", ["Explain why KV-cache memory limits concurrency, and design admission control around it."]],
  ["Problem and mechanism", ["Prefill processes the whole prompt in parallel and is mostly compute bound. Decode yields one token at a time and is usually limited by memory bandwidth.", "Continuous batching changes the batch every iteration, so finished requests release their slot at once.", "PagedAttention stores the KV cache in non-contiguous blocks, reducing wasted memory."]],
  ["Trade-offs", ["Reserve the worst case (this code): no preemption, but idle blocks and lower throughput.", "Allocate as tokens arrive: more concurrency, but must preempt, swap or recompute when memory runs out."]],
  ["Failure modes", ["Unbounded queue: latency grows until clients time out and retry. Reject early.", "Long prompt stalls decoding for others: chunk prefill.", "Abandoned streams keep generating: cancel on disconnect."]],
  ["Operations (illustrative)", ["Invariants: reserved blocks never exceed capacity; every request has a token limit.", "p95 time to first token under 1 s, queue capped, rejections alerted above 1%. The serving team rolls back engine and model config together."]],
  ["Do you need to self-host?", ["Run the break-even calculator first. A hosted API is often simpler at low or uneven volume."]],
  ["Exercise", ["Change the scheduler to allocate blocks as tokens are generated, and add preemption."]],
  ["Knowledge check", ["Why can a GPU with spare compute refuse new requests? (KV-cache blocks are exhausted.)"]],
];
export const prompt = "This module needs no prompt: scheduling is deterministic code.";
