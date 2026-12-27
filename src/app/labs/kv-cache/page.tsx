"use client";
import { useState } from "react";
import { kvCache, type KvInput } from "../../../lib/kv-cache";
const labels: Record<keyof KvInput, string> = { layers: "Layers", kvHeads: "Key/value heads", headDim: "Head dimension", bytes: "Bytes per element", tokens: "Cached tokens per sequence", sequences: "Concurrent sequences" };
export default function Lab() {
  const [v, set] = useState<KvInput>({ layers: 32, kvHeads: 8, headDim: 128, bytes: 2, tokens: 8192, sequences: 16 });
  const r = kvCache(v);
  return <><h1>KV-cache memory</h1>
    {(Object.keys(labels) as (keyof KvInput)[]).map((k) => <label key={k}>{labels[k]}
      <input type="number" min={1} value={v[k]} onChange={(e) => set({ ...v, [k]: Number(e.target.value) })} /></label>)}
    <div aria-live="polite">{r.ok ? <>
      <p>Per token: 2 × {v.layers} × {v.kvHeads} × {v.headDim} × {v.bytes} = {r.perToken.toLocaleString("en")} bytes</p>
      <p>Total: {r.perToken.toLocaleString("en")} × {v.tokens} × {v.sequences} = <strong>{(r.total / 2 ** 30).toFixed(2)} GiB</strong></p>
    </> : <p role="alert">{r.error}</p>}</div>
    <p>Memory grows linearly with tokens and with sequences. This assumes dense, unshared caches and excludes model weights, activations and allocator overhead. Prefix sharing lowers the real figure.</p></>;
}
