"use client";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CALCS, PROFILES, validate, type Calc, type Values } from "@/lib/calculators";
import { kvCache } from "@/lib/kv-cache";
import { mulberry32 } from "./labkit";
import { Pager } from "@/components/cards";
import { useProgress } from "@/lib/progress";

/* ---------- k-NN engine ---------- */
const CLASS_COLORS: Record<string, string> = { apple: "#e05252", pear: "#3faf72", plum: "#7b5cd6" };
type FruitPoint = { x: number; y: number; label: string };

function classifyKnn(pt: { x: number; y: number }, dataset: FruitPoint[], k: number) {
  const sorted = dataset.map((d) => ({ d, dist: Math.hypot(d.x - pt.x, d.y - pt.y) })).sort((a, b) => a.dist - b.dist);
  const votes: Record<string, number> = {};
  sorted.slice(0, Math.max(1, k)).forEach((s) => { votes[s.d.label] = (votes[s.d.label] || 0) + 1; });
  let best: string | null = null, bestN = -1;
  for (const [label, n] of Object.entries(votes)) if (n > bestN) { best = label; bestN = n; }
  return { label: best, votes, confidence: bestN / Math.max(1, Math.min(k, sorted.length)) };
}

function genFruit(seed: number, counts?: Record<string, number>): FruitPoint[] {
  const rng = mulberry32(seed);
  const centers: Record<string, [number, number]> = { apple: [3.6, 3.8], pear: [6.4, 3.6], plum: [5.0, 5.4] };
  const pts: FruitPoint[] = [];
  for (const [label, [cx, cy]] of Object.entries(centers)) {
    const n = counts ? counts[label] ?? 60 : 60;
    for (let i = 0; i < n; i++) {
      const gx = (rng() + rng() + rng()) / 3 - 0.5, gy = (rng() + rng() + rng()) / 3 - 0.5;
      pts.push({ x: Math.min(9.7, Math.max(0.3, cx + gx * 6.0)), y: Math.min(9.7, Math.max(0.3, cy + gy * 6.0)), label });
    }
  }
  return pts;
}

function confusionFor(points: FruitPoint[], k: number, trainFrac: number, seed: number) {
  const rng = mulberry32(seed);
  const idx = points.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [idx[i], idx[j]] = [idx[j]!, idx[i]!]; }
  const cut = Math.floor(points.length * trainFrac);
  const train = idx.slice(0, cut).map((i) => points[i]!);
  const test = idx.slice(cut).map((i) => points[i]!);
  const labels = Object.keys(CLASS_COLORS);
  const M: Record<string, Record<string, number>> = {};
  labels.forEach((a) => { M[a] = {}; labels.forEach((b) => { M[a]![b] = 0; }); });
  test.forEach((p) => { const r = classifyKnn(p, train, k); if (r.label) M[p.label]![r.label] = (M[p.label]![r.label] ?? 0) + 1; });
  const correct = labels.reduce((a, l) => a + (M[l]![l] ?? 0), 0);
  return { M, labels, testN: test.length, trainN: train.length, accuracy: test.length ? correct / test.length : 0 };
}

function matrixTable(M: Record<string, Record<string, number>>, labels: string[], extra?: React.ReactNode) {
  return (
    <div className="matrix" style={{ gridTemplateColumns: `auto repeat(${labels.length},1fr)` }}>
      <span className="axis" />
      {labels.map((l) => <span className="axis" key={l}>pred {l}</span>)}
      {labels.map((a) => (
        <Fragment key={a}>
          <span className="axis" dangerouslySetInnerHTML={{ __html: `actual<br>${a}` }} />
          {labels.map((b) => {
            const v = M[a]?.[b] ?? 0;
            return (
              <div className={`cell ${a === b && v > 0 ? "hit" : a !== b && v > 0 ? "miss" : ""}`} key={b}>
                <b>{v}</b><small>{a === b ? "correct" : "wrong"}</small>
              </div>
            );
          })}
        </Fragment>
      ))}
      {extra ? <div style={{ gridColumn: `1 / span ${labels.length + 1}` }}>{extra}</div> : null}
    </div>
  );
}

/* ---------- Pattern Lab ---------- */
function PatternLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [points, setPoints] = useState<FruitPoint[]>(() => genFruit(42, { apple: 18, pear: 18, plum: 18 }));
  const [k, setK] = useState(3);
  const [cls, setCls] = useState("apple");
  const [boundary, setBoundary] = useState(false);
  const dpr = typeof window === "undefined" ? 1 : Math.min(2, window.devicePixelRatio || 1);

  const draw = useCallback(() => {
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--surface2").trim();
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (boundary && points.length) {
      const step = 12 * dpr;
      for (let px = 0; px < W; px += step) {
        for (let py = 0; py < H; py += step) {
          const pt = { x: (px / W) * 10, y: 10 - (py / H) * 10 };
          const r = classifyKnn(pt, points, k);
          ctx.globalAlpha = 0.13; ctx.fillStyle = CLASS_COLORS[r.label ?? "apple"] ?? "#999"; ctx.fillRect(px, py, step, step); ctx.globalAlpha = 1;
        }
      }
    }
    ctx.strokeStyle = "rgba(128,128,150,.18)"; ctx.lineWidth = 1;
    for (let i = 1; i < 10; i++) {
      const gx = (i / 10) * W, gy = (i / 10) * H;
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }
    for (const p of points) {
      const px = (p.x / 10) * W, py = (1 - p.y / 10) * H;
      ctx.beginPath(); ctx.arc(px, py, 6 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = CLASS_COLORS[p.label] ?? "#999"; ctx.fill();
      ctx.lineWidth = 1.6 * dpr; ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.stroke();
    }
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim();
    ctx.font = `${11 * dpr}px monospace`;
    ctx.fillText("weight →", W - 78 * dpr, H - 8 * dpr);
    ctx.save(); ctx.translate(10 * dpr, 90 * dpr); ctx.rotate(-Math.PI / 2); ctx.fillText("colour score →", 0, 0); ctx.restore();
  }, [points, k, boundary, dpr]);

  useEffect(() => { draw(); }, [draw]);

  const res = points.length >= 6 ? confusionFor(points, k, 0.7, 42) : null;
  return (
    <div className="lab reveal" id="lab-knn">
      <div className="labhd"><div><h3>🍎 Pattern Lab — the k-NN playground</h3>
        <p>Click to place fruit on the weight × colour-score plane. Choose k. Toggle the boundary. Split and evaluate.</p></div></div>
      <div className="labbd">
        <div className="lab-toolbar">
          <span className="small muted">class:</span>
          <span className="segctl">{Object.keys(CLASS_COLORS).map((c) => (
            <button key={c} data-c={c} className={cls === c ? "on" : ""} onClick={() => setCls(c)}>{c}</button>
          ))}</span>
          <span className="small muted">k:</span>
          <span className="segctl">{[1, 3, 5, 7].map((kk) => (
            <button key={kk} className={k === kk ? "on" : ""} onClick={() => setK(kk)}>{kk}</button>
          ))}</span>
          <button className="btn small ghost" onClick={() => setBoundary((b) => !b)}>Show boundary: {boundary ? "on" : "off"}</button>
          <button className="btn small ghost" onClick={() => setPoints(genFruit(42, { apple: 18, pear: 18, plum: 18 }))}>Load fruit sample</button>
          <button className="btn small ghost" onClick={() => setPoints([])}>Clear</button>
        </div>
        <canvas
          ref={canvasRef} className="labcanvas" height={380}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width) * 10;
            const y = 10 - ((e.clientY - r.top) / r.height) * 10;
            setPoints((pts) => [...pts, { x: Math.min(9.9, Math.max(0.1, x)), y: Math.min(9.9, Math.max(0.1, y)), label: cls }]);
          }}
        />
        <div className="readouts">
          {res ? <>
            <div className="readout"><b>{points.length}</b><span>points</span></div>
            <div className="readout"><b>{res.trainN}/{res.testN}</b><span>train/test</span></div>
            <div className="readout"><b>{Math.round(res.accuracy * 100)}%</b><span>test accuracy</span></div>
            <div className="readout"><b>k={k}</b><span>neighbours</span></div>
          </> : (
            <div className="readout" style={{ flex: 1 }}><b style={{ fontSize: 15, fontFamily: "var(--sans)" }}>Place at least 6 points (mix the classes!) to enable the train/test evaluation.</b></div>
          )}
        </div>
        {res && <div style={{ marginTop: 8 }}>{matrixTable(res.M, res.labels, <p className="small muted" style={{ margin: "6px 0 0" }}>70/30 split on seed 42 — the same default the course app uses.</p>)}</div>}
        <div className="notice small"><b>Engine:</b> <code className="mono">classifyKnn(point, dataset, k) → {"{ label, votes, confidence }"}</code> — the deterministic classifier used in this learning environment. The application around it decides what you may click, which ks you may pick, and how honest the readouts are.</div>
      </div>
    </div>
  );
}

/* ---------- Bias Simulator ---------- */
function BiasSim() {
  const [keep, setKeep] = useState<Record<string, number>>({ apple: 1, pear: 1, plum: 1 });
  const [windowW, setWindowW] = useState(10);
  const out = useMemo(() => {
    const pool = genFruit(1234, { apple: 60, pear: 60, plum: 60 });
    const test = genFruit(999, { apple: 25, pear: 25, plum: 25 });
    const rng = mulberry32(7);
    const train: FruitPoint[] = [];
    for (const label of Object.keys(CLASS_COLORS)) {
      const items = pool.filter((p) => p.label === label && p.x <= windowW).sort(() => rng() - 0.5);
      const keepN = Math.max((keep[label] ?? 1) < 0.05 ? 0 : 1, Math.round(items.length * (keep[label] ?? 1)));
      train.push(...items.slice(0, keepN));
    }
    const labels = Object.keys(CLASS_COLORS);
    const M: Record<string, Record<string, number>> = {};
    labels.forEach((a) => { M[a] = {}; labels.forEach((b) => { M[a]![b] = 0; }); });
    test.forEach((p) => { const r = classifyKnn(p, train, 3); if (r.label) M[p.label]![r.label] = (M[p.label]![r.label] ?? 0) + 1; });
    const recalls = labels.map((l) => {
      const tot = labels.reduce((a, b) => a + (M[l]![b] ?? 0), 0);
      return [l, tot ? (M[l]![l] ?? 0) / tot : 0] as [string, number];
    });
    const correct = labels.reduce((a, l) => a + (M[l]![l] ?? 0), 0);
    const acc = correct / test.length;
    let tacc = 0, tn = 0;
    const step = train.length > 200 ? 2 : 1;
    for (let i = 0; i < train.length; i += step) {
      const rest = train.slice(0, i).concat(train.slice(i + 1));
      if (rest.length && classifyKnn(train[i]!, rest, 3).label === train[i]!.label) tacc++;
      tn++;
    }
    return { recalls, acc, trainAcc: tn ? tacc / tn : 0, trainN: train.length };
  }, [keep, windowW]);

  const worst = out.recalls.reduce((a, b) => (b[1] < a[1] ? b : a));
  const gap = out.trainAcc - out.acc;
  const verdict = worst[1] < 0.4
    ? <><b>The trap is sprung.</b> The collectors never sampled weight above {windowW.toFixed(1)} — so {worst[0]}s are {Math.round(worst[1] * 100)}% recalled while <em>seen-data</em> accuracy still reads {Math.round(out.trainAcc * 100)}%. A headline would print the training number. The confusion matrix prints the truth.</>
    : gap > 0.12
      ? <><b>A quiet divergence.</b> Seen-data accuracy ({Math.round(out.trainAcc * 100)}%) now outruns unseen-data accuracy ({Math.round(out.acc * 100)}%) by {Math.round(gap * 100)} points — the classic sampling-bias signature. The model is confident exactly where it was never taught.</>
      : <>Healthy — the collection window covers the fruit, every class is represented, and seen/unseen accuracy agree. Now shrink the window and watch honest numbers diverge.</>;

  return (
    <div className="lab reveal" id="lab-bias">
      <div className="labhd"><div><h3>⚖️ Bias Simulator — break a classifier on purpose</h3>
        <p>Skew the training set class by class. The balanced test set does not move. Watch per-class recall collapse while accuracy smiles.</p></div></div>
      <div className="labbd">
        <div className="lab-toolbar">
          <div className="sliderrow" style={{ minWidth: 280 }}>
            <span>collection window</span>
            <input type="range" min={2} max={10} step={0.1} value={windowW} onChange={(e) => setWindowW(parseFloat(e.target.value))} aria-label="Collection window" />
            <output>≤ {windowW.toFixed(1)}</output>
          </div>
          {Object.keys(CLASS_COLORS).map((l) => (
            <div className="sliderrow" key={l}>
              <span style={{ color: CLASS_COLORS[l] }}>{l} kept</span>
              <input type="range" min={0} max={3} step={0.1} value={keep[l] ?? 1} onChange={(e) => setKeep((s) => ({ ...s, [l]: parseFloat(e.target.value) }))} aria-label={`${l} kept multiplier`} />
              <output>×{(keep[l] ?? 1).toFixed(1)}</output>
            </div>
          ))}
        </div>
        <div className="readouts">
          <div className="readout" style={{ flex: 2 }}>
            <b style={{ fontSize: 14, fontFamily: "var(--sans)" }}>recall per class (balanced test set, k=3)</b>
            {out.recalls.map(([l, r]) => (
              <div key={l} style={{ display: "grid", gridTemplateColumns: "70px 1fr 46px", alignItems: "center", gap: 10, margin: "6px 0" }}>
                <span className="mono small" style={{ color: CLASS_COLORS[l] }}>{l}</span>
                <div style={{ height: 10, borderRadius: 99, background: "var(--surface2)" }}>
                  <div style={{ height: "100%", width: `${Math.round(r * 100)}%`, borderRadius: 99, background: CLASS_COLORS[l], transition: "width .3s" }} />
                </div>
                <span className="mono small">{Math.round(r * 100)}%</span>
              </div>
            ))}
          </div>
          <div className="readout"><b>{Math.round(out.acc * 100)}%</b><span>accuracy on unseen data</span></div>
          <div className="readout"><b>{Math.round(out.trainAcc * 100)}%</b><span>accuracy on seen data</span></div>
          <div className="readout"><b>{out.trainN}</b><span>training points</span></div>
        </div>
        <div className="notice small">{verdict}</div>
      </div>
    </div>
  );
}

/* ---------- Threshold Explorer ---------- */
function genScores(seed: number, n: number, mu: number, sd: number) {
  const rng = mulberry32(seed);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const g = (rng() + rng() + rng() + rng() + rng() + rng()) / 6 - 0.5;
    out.push(Math.min(0.99, Math.max(0.01, mu + g * sd * 4.2)));
  }
  return out;
}

function ThresholdExplorer() {
  const [t, setT] = useState(0.5);
  const [mode, setMode] = useState<"real" | "bal">("real");
  const out = useMemo(() => {
    const pos = genScores(42, mode === "bal" ? 300 : 60, 0.72, 0.12);
    const neg = genScores(1337, mode === "bal" ? 300 : 540, 0.35, 0.13);
    let tp = 0, fp = 0, fn = 0, tn = 0;
    pos.forEach((s) => { if (s >= t) tp++; else fn++; });
    neg.forEach((s) => { if (s >= t) fp++; else tn++; });
    const prec = tp + fp ? tp / (tp + fp) : 0, rec = tp + fn ? tp / (tp + fn) : 0, acc = (tp + tn) / (pos.length + neg.length);
    const f1 = prec + rec ? (2 * prec * rec) / (prec + rec) : 0;
    return { prec, rec, f1, acc, M: { genuine: { genuine: tp, junk: fp }, junk: { genuine: fn, junk: tn } } };
  }, [t, mode]);

  const trap = out.rec < 0.15 && out.acc > 0.85
    ? <><b>The accuracy trap, live.</b> Recall has fallen to {Math.round(out.rec * 100)}% but accuracy reads {Math.round(out.acc * 100)}% — the threshold quietly became “reject almost everything”. On imbalanced traffic, accuracy alone would sign off on that.</>
    : <>Slide the threshold and find your product’s trade-off. Precision and recall are negotiable; hiding the trade is not.</>;

  return (
    <div className="lab reveal" id="lab-threshold">
      <div className="labhd"><div><h3>🎯 Threshold Explorer — precision vs recall, live</h3>
        <p>A scored stream of genuine vs junk items. Slide the decision threshold and watch the confusion matrix trade precision for recall.</p></div></div>
      <div className="labbd">
        <div className="lab-toolbar">
          <div className="sliderrow">
            <span>threshold</span>
            <input type="range" min={0.05} max={0.95} step={0.01} value={t} onChange={(e) => setT(parseFloat(e.target.value))} aria-label="Decision threshold" />
            <output>{t.toFixed(2)}</output>
          </div>
          <span className="segctl">
            <button className={mode === "real" ? "on" : ""} onClick={() => setMode("real")}>imbalanced 1:9</button>
            <button className={mode === "bal" ? "on" : ""} onClick={() => setMode("bal")}>balanced 1:1</button>
          </span>
        </div>
        <div className="readouts">
          <div className="readout"><b>{Math.round(out.prec * 100)}%</b><span>precision</span></div>
          <div className="readout"><b>{Math.round(out.rec * 100)}%</b><span>recall</span></div>
          <div className="readout"><b>{Math.round(out.f1 * 100)}%</b><span>F1</span></div>
          <div className="readout"><b>{Math.round(out.acc * 100)}%</b><span>accuracy</span></div>
        </div>
        <div style={{ marginTop: 8 }}>{matrixTable(out.M, ["genuine", "junk"])}</div>
        <div className="notice small">{trap}</div>
      </div>
    </div>
  );
}

/* ---------- Rule Chatbot ---------- */
function RuleChatbot() {
  const defaultRules = [
    { p: "hello*", r: "Hello! I am a rule engine: six patterns, first match wins, no magic — just ordered if/then." },
    { p: "what is *", r: "I only know what my rules say about a thing. For actual knowledge, try the glossary — I am honest about that." },
    { p: "*your name*", r: "I am the Dojo Chatbot. My engine is matchRule(input, rules) → { reply, rule, matched }." },
    { p: "*weather*", r: "I have no live data. A real bot would call an API here — which makes it an application wrapped around an engine, not a brain." },
    { p: "*fruit*", r: "Fruit? The Pattern Lab above classifies apples, pears and plums with k-NN. Different engine, same course." },
    { p: "bye*", r: "Goodbye. Remember: first match wins, and the fallback is a feature, not an apology." },
  ];
  const fallback = "I do not have a rule for that. (That was the fallback rule — the honest answer every chatbot needs.)";
  const [rules, setRules] = useState(defaultRules);
  const [log, setLog] = useState<{ who: "user" | "bot"; text: string; trace: string }[]>([]);
  const [hit, setHit] = useState(-1);
  const [pat, setPat] = useState("");
  const [reply, setReply] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const send = () => {
    const input = inputRef.current; if (!input) return;
    const text = input.value.trim(); if (!text) return;
    const lower = text.toLowerCase();
    let h = -1, rep = fallback;
    rules.forEach((r, i) => {
      if (h >= 0) return;
      const re = new RegExp("^" + r.p.split("*").map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$", "i");
      if (re.test(lower)) { h = i; rep = r.r; }
    });
    setLog((l) => [...l, {
      who: "user", text, trace: "",
    }, {
      who: "bot", text: rep,
      trace: h >= 0 ? `engine trace: rule ${h + 1} “${rules[h]?.p}” matched` : "engine trace: no rule matched → fallback",
    }]);
    setHit(h);
    input.value = "";
    setTimeout(() => { if (logRef.current) logRef.current.scrollTop = 999999; }, 30);
  };

  return (
    <div className="lab reveal" id="lab-chatbot">
      <div className="labhd"><div><h3>💬 Rule Chatbot — first match wins</h3>
        <p>Wildcard patterns, ordered rules, a fallback that tells the truth. Add your own rules and watch the trace.</p></div></div>
      <div className="labbd"><div className="calcgrid">
        <div>
          <div className="rules-panel">
            {rules.map((r, i) => (
              <div className={`rule-line${i === hit ? " hit" : ""}`} key={i}>
                <span className="pat">{r.p}</span><span className="arr">→</span>
                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.r}</span>
                {i === hit ? <span className="chip jade">matched</span>
                  : <button className="iconbtn" style={{ width: 24, height: 24, fontSize: 11 }} aria-label={`Delete rule ${r.p}`}
                      onClick={() => { setRules((rs) => rs.filter((_, j) => j !== i)); setHit(-1); }}>✕</button>}
              </div>
            ))}
            <div className="rule-line"><span className="pat">fallback</span><span className="arr">→</span><span style={{ flex: 1 }}>{fallback}</span></div>
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
            <input value={pat} onChange={(e) => setPat(e.target.value)} placeholder="pattern e.g. *help*" aria-label="Rule pattern"
              style={{ flex: 1, border: "1px solid var(--line2)", borderRadius: 8, padding: "7px 10px", background: "var(--bg)", color: "var(--ink)", fontFamily: "var(--mono)", fontSize: 12 }} />
            <input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="reply" aria-label="Rule reply"
              style={{ flex: 1.4, border: "1px solid var(--line2)", borderRadius: 8, padding: "7px 10px", background: "var(--bg)", color: "var(--ink)", fontSize: 12 }} />
            <button className="btn small primary" onClick={() => {
              if (!pat.trim() || !reply.trim()) return;
              setRules((rs) => [...rs, { p: pat.trim(), r: reply.trim() }]);
              setPat(""); setReply("");
            }}>add rule</button>
          </div>
        </div>
        <div className="chatbox">
          <div className="chatlog" ref={logRef}>
            {log.length === 0 && <div className="msg bot">Say something — try “hello”, “what is k-NN”, “tell me about the weather”. The trace under each reply shows which rule fired.</div>}
            {log.map((m, i) => (
              <div key={i} className={`msg ${m.who}`}>{m.text}{m.trace ? <span className="trace">{m.trace}</span> : null}</div>
            ))}
          </div>
          <div className="chatinput">
            <input ref={inputRef} placeholder="say something…" aria-label="Message the chatbot"
              onKeyDown={(e) => { if (e.key === "Enter") send(); }} />
            <button className="btn small primary" onClick={send}>send</button>
          </div>
        </div>
      </div></div>
    </div>
  );
}

/* ---------- Calculators ---------- */
const MONEY_CALCS = new Set(["rag-cost", "break-even", "unit-economics", "token-cost", "monthly-cost", "agent-amplification", "cache-roi"]);
const fmt = (n: number) => (Math.abs(n) >= 1000 ? Math.round(n).toLocaleString("en-US") : String(Math.round(n * 100) / 100));
const money = (n: number) => (n < 0 ? "-$" + fmt(-n) : "$" + fmt(n));

function CalcRunner({ c, id }: { c: Calc; id: string }) {
  const [v, setV] = useState<Values>(() => Object.fromEntries(c.fields.map(([k, , init]) => [k, init])));
  const err = validate(c, v);
  const r = err ? null : c.run(v);
  return (
    <div className="calc-form">
      <h3 style={{ marginBottom: 2 }}>{c.title}</h3>
      <div className="small muted" style={{ marginBottom: 14 }}>
        {c.formula.map((f) => <span className="mono" key={f} style={{ display: "block" }}>{f}</span>)}
      </div>
      {id === "token-cost" || id === "agent-amplification" ? (
        <div className="profiles"><span className="small muted" style={{ alignSelf: "center" }}>workload:</span>
          {Object.keys(PROFILES).map((p) => (
            <button key={p} className="chip" style={{ cursor: "pointer" }} onClick={() => setV((old) => ({ ...old, ...PROFILES[p] }))}>{p}</button>
          ))}
        </div>
      ) : null}
      {c.fields.map(([k, label]) => (
        <div className="field" key={k}>
          <label htmlFor={`calc-${k}`}>{label}</label>
          <input id={`calc-${k}`} type="number" min={0} step="any" value={v[k] ?? 0}
            onChange={(e) => setV((old) => ({ ...old, [k]: parseFloat(e.target.value) || 0 }))} />
        </div>
      ))}
      {err ? <div className="calc-err">⚠ {err}</div> : r ? (
        <>
          <div className="calc-total"><span>{c.title} · {c.unit ?? "result"}</span><b>{MONEY_CALCS.has(id) ? money(r.total) : fmt(r.total)}</b></div>
          <div className="calc-steps">{r.steps.map(([kk, nn]) => <div className="row" key={kk}><span>{kk}</span><b>{fmt(nn)}</b></div>)}</div>
        </>
      ) : null}
      <div className="calc-notes">{c.notes}</div>
    </div>
  );
}

function KvLab() {
  const [v, setV] = useState({ layers: 32, kvHeads: 8, headDim: 128, bytes: 2, tokens: 8192, sequences: 64 });
  const presets: Record<string, Partial<typeof v>> = {
    "7B-class (fp16)": { layers: 32, kvHeads: 32, headDim: 128, bytes: 2 },
    "70B-class (GQA, fp16)": { layers: 80, kvHeads: 8, headDim: 128, bytes: 2 },
    "7B-class (int8 KV)": { layers: 32, kvHeads: 32, headDim: 128, bytes: 1 },
  };
  const human = (b: number) => (b > 1e9 ? (b / 1e9).toFixed(2) + " GB" : b > 1e6 ? (b / 1e6).toFixed(1) + " MB" : fmt(b) + " B");
  const res = kvCache(v);
  const FIELDS: [keyof typeof v, string][] = [["layers", "Transformer layers"], ["kvHeads", "KV heads (after GQA)"], ["headDim", "Head dimension"], ["bytes", "Bytes per KV element"], ["tokens", "Tokens per sequence"], ["sequences", "Concurrent sequences"]];
  return (
    <div className="calc-form">
      <h3 style={{ marginBottom: 2 }}>KV-cache memory</h3>
      <div className="small muted mono" style={{ marginBottom: 14 }}>per token = 2 × layers × kv-heads × head-dim × bytes</div>
      <div className="profiles">{Object.keys(presets).map((p) => (
        <button key={p} className="chip" style={{ cursor: "pointer" }} onClick={() => setV((old) => ({ ...old, ...presets[p] }))}>{p}</button>
      ))}</div>
      {FIELDS.map(([k, label]) => (
        <div className="field" key={k}>
          <label htmlFor={`kv-${k}`}>{label}</label>
          <input id={`kv-${k}`} type="number" min={1} step={1} value={v[k]} onChange={(e) => setV((old) => ({ ...old, [k]: parseInt(e.target.value) || 0 }))} />
        </div>
      ))}
      {res.ok ? (
        <>
          <div className="calc-total"><span>per token · total for {fmt(v.tokens)} tokens × {fmt(v.sequences)} sequences</span>
            <b>{human(res.perToken)} / token · {human(res.total)}</b></div>
          <div className="calc-steps">
            <div className="row"><span>Per-token KV bytes</span><b>{fmt(res.perToken)}</b></div>
            <div className="row"><span>Per-sequence KV bytes</span><b>{fmt(res.perToken * v.tokens)}</b></div>
            <div className="row"><span>Total for the whole batch</span><b>{human(res.total)}</b></div>
          </div>
        </>
      ) : <div className="calc-err">⚠ {res.error}</div>}
      <div className="calc-notes">This is decode-phase working memory per concurrent sequence — it decides how many sequences a GPU can hold, which decides throughput as much as weight memory does. GQA (fewer KV heads) and quantised KV exist to shrink exactly this number. Illustrative model shapes, not measurements.</div>
    </div>
  );
}

function Calculators() {
  const entries = useMemo(() => Object.entries(CALCS), []);
  const [sel, setSel] = useState<string>(entries[0]?.[0] ?? "gpu-capacity");
  const [kv, setKv] = useState(false);
  return (
    <div className="lab reveal" id="lab-calc">
      <div className="labhd"><div><h3>🧮 The calculators</h3>
        <p>Thirteen live calculators from the serving and economics chapters, plus the KV-cache lab. Every number is arithmetic you can defend in a design review.</p></div></div>
      <div className="labbd"><div className="calcgrid">
        <div className="calc-picker" aria-label="Choose a calculator">
          {entries.map(([id, c]) => (
            <button key={id} className={`calc-item${!kv && sel === id ? " on" : ""}`} onClick={() => { setSel(id); setKv(false); }}>
              <span>{c.title}</span><span className="unit">{c.unit ?? ""}</span>
            </button>
          ))}
          <button className={`calc-item${kv ? " on" : ""}`} onClick={() => setKv(true)}>
            <span>KV-cache memory</span><span className="unit">bytes</span>
          </button>
        </div>
        <div>{kv ? <KvLab /> : <CalcRunner c={CALCS[sel]!} id={sel} />}</div>
      </div></div>
    </div>
  );
}

/* ---------- page ---------- */
export default function LabsPage() {
  const progress = useProgress();
  const labsDone = progress.mounted && progress.data.foundations.includes("labs-page");
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / Labs</div>
    <span className="kicker reveal">Green belt · practice bench</span>
    <h1 className="pagetitle reveal">The labs</h1>
    <p className="lede reveal">Everything here runs in your browser, deterministically (seed 42 by default) and offline. Break things
      on purpose — that is the pedagogy. Every lab is also linked from its foundations unit.</p>
    <PatternLab />
    <BiasSim />
    <ThresholdExplorer />
    <RuleChatbot />
    <Calculators />
    <div className="btnrow" style={{ marginTop: 26 }}>
      {labsDone ? <button className="btn primary" disabled>✓ Bench visited</button>
        : <button className="btn primary" onClick={() => progress.mark("foundations", "labs-page", 10, "practice bench")}>Mark the bench as visited (+10 XP)</button>}
    </div>
    <Pager prev={["/foundations/", "Foundations"]} next={["/halls/inference/", "Hall 5: Inference & serving"]} />
    <p className="small muted" style={{ marginTop: 18 }}>Prefer one calculator per page? The <Link href="/labs/kv-cache/">KV-cache lab</Link> and every calculator has its own page — e.g. <Link href="/labs/token-cost/">token cost</Link> — each with sensitivity readouts.</p>
  </>;
}
