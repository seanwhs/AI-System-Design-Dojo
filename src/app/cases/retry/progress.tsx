"use client";
import { useSyncExternalStore } from "react";
import { KEY, parse } from "../../../lib/persistence";
const subscribe = (f: () => void) => { window.addEventListener("storage", f); return () => window.removeEventListener("storage", f); };
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export default function Saved({ drill }: { drill: string }) {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const l = parse(raw);
  const reset = () => { try { localStorage.removeItem(KEY); } catch {} window.dispatchEvent(new Event("storage")); };
  const download = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([raw ?? ""], { type: "application/json" })); a.download = "dojo-progress.json"; a.click(); URL.revokeObjectURL(a.href); };
  if (l.status === "empty") return <p>No saved attempts yet.</p>;
  const d = l.status === "ok" ? l.data.drills[drill] : undefined;
  return <p>{d ? `Best ${d.best}, attempts ${d.attempts}.` : "Saved progress could not be read. Export it, then reset."}{" "}
    <button className="underline mr-3" onClick={download}>Export progress</button><button className="underline" onClick={reset}>Reset all progress</button></p>;
}
