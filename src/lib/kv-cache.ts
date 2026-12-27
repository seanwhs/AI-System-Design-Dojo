export interface KvInput { layers: number; kvHeads: number; headDim: number; bytes: number; tokens: number; sequences: number }
export type KvResult = { ok: true; perToken: number; total: number } | { ok: false; error: string };
export function kvCache(i: KvInput): KvResult {
  const bad = Object.entries(i).find(([, v]) => !Number.isInteger(v) || v <= 0);
  if (bad) return { ok: false, error: `${bad[0]} must be a positive whole number` };
  const perToken = 2 * i.layers * i.kvHeads * i.headDim * i.bytes;
  return { ok: true, perToken, total: perToken * i.tokens * i.sequences };
}
