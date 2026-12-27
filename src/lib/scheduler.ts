export interface Job { id: string; prompt: number; maxNew: number }
/** Continuous batching with worst-case KV reservation: no preemption is ever needed, at the cost of idle blocks. */
export class Scheduler {
  private queue: Job[] = [];
  private running = new Map<string, { blocks: number; left: number }>();
  constructor(private totalBlocks: number, private blockSize: number, private maxQueue: number) {}
  private need = (j: Job) => Math.ceil((j.prompt + j.maxNew) / this.blockSize);
  get free() { return this.totalBlocks - [...this.running.values()].reduce((s, r) => s + r.blocks, 0); }
  submit(j: Job): "queued" | "too_large" | "overloaded" | "invalid" {
    const ok = Number.isInteger(j.prompt) && Number.isInteger(j.maxNew) && j.prompt > 0 && j.maxNew > 0;
    if (!ok || this.running.has(j.id) || this.queue.some((q) => q.id === j.id)) return "invalid";
    if (this.need(j) > this.totalBlocks) return "too_large";
    if (this.queue.length >= this.maxQueue) return "overloaded";
    this.queue.push(j);
    return "queued";
  }
  cancel(id: string) { this.running.delete(id); this.queue = this.queue.filter((j) => j.id !== id); }
  /** One decode iteration: admit in arrival order, produce one token each, release finished jobs. */
  step(): { batch: string[]; finished: string[] } {
    while (this.queue[0] && this.need(this.queue[0]) <= this.free) {
      const j = this.queue.shift()!;
      this.running.set(j.id, { blocks: this.need(j), left: j.maxNew });
    }
    const batch = [...this.running.keys()], finished: string[] = [];
    for (const [id, r] of this.running) if (--r.left === 0) { this.running.delete(id); finished.push(id); }
    return { batch, finished };
  }
}
