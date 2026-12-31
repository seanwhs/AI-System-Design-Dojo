/** Mermaid-ish flow renderer: turns the repo's flowchart / state-diagram
 *  strings into chains of typed nodes (start / decision / db) joined by
 *  labelled arrows — the "hand-drawn mechanism panel" look. Server-safe. */

interface FlowNode { label: string; kind: "" | "decision" | "db" | "start" }
interface FlowEdge { from: string; to: string; label: string; dotted: boolean }

export function parseFlow(src: string): { nodes: Map<string, FlowNode>; edges: FlowEdge[] } {
  const nodes = new Map<string, FlowNode>();
  const edges: FlowEdge[] = [];
  let starCount = 0;

  function parseNode(fragRaw: string): { id: string; label: string | null; kind: FlowNode["kind"] } | null {
    const frag = fragRaw.trim();
    if (/^\[\*\]$/.test(frag)) return { id: "__star__", label: null, kind: "start" };
    let m = frag.match(/^([A-Za-z0-9_]+)\[\(([^\]]*)\)\]$/); if (m) return { id: m[1]!, label: m[2] ?? null, kind: "db" };
    m = frag.match(/^([A-Za-z0-9_]+)\[([^\]]*)\]$/); if (m) return { id: m[1]!, label: m[2] ?? null, kind: "" };
    m = frag.match(/^([A-Za-z0-9_]+)\{([^}]*)\}$/); if (m) return { id: m[1]!, label: m[2] ?? null, kind: "decision" };
    m = frag.match(/^([A-Za-z0-9_]+)$/); if (m) return { id: m[1]!, label: null, kind: "" };
    return null;
  }
  function reg(n: { id: string; label: string | null; kind: FlowNode["kind"] }): string | null {
    let id = n.id;
    if (id === "__star__") { id = starCount++ === 0 ? "start" : "end"; n.label = id; n.kind = "start"; }
    if (!nodes.has(id)) nodes.set(id, { label: n.label || id, kind: n.kind || "" });
    else if (n.label) { const ex = nodes.get(id)!; ex.label = n.label; }
    return id;
  }

  for (const raw of src.split("\n")) {
    const line = raw.trim();
    if (!line || /^%%/.test(line) || /^(flowchart|stateDiagram|direction|classDef|note |style |subgraph|end$)/.test(line)) continue;
    let m: RegExpMatchArray | null;
    let left: string, right: string, dotted = false, label = "";
    if ((m = line.match(/^(.+?)\s*-\.\s*(.*?)\s*\.->\s*(.+)$/))) { dotted = true; label = m[2] ?? ""; left = m[1] ?? ""; right = m[3] ?? ""; }
    else if ((m = line.match(/^(.+?)\s*--\s*(.*?)\s*-->\s*(.+)$/))) { label = m[2] ?? ""; left = m[1] ?? ""; right = m[3] ?? ""; }
    else if ((m = line.match(/^(.+?)\s*-->\s*\|([^|]*)\|\s*(.+)$/))) { label = m[2] ?? ""; left = m[1] ?? ""; right = m[3] ?? ""; }
    else if ((m = line.match(/^(.+?)\s*-.->\s*(.+)$/))) { dotted = true; left = m[1] ?? ""; right = m[2] ?? ""; }
    else if ((m = line.match(/^(.+?)\s*-->\s*(.+)$/))) { left = m[1] ?? ""; right = m[2] ?? ""; }
    else { const n = parseNode(line); if (n) reg(n); continue; }
    const sm = right.match(/^([A-Za-z0-9_]+)\s*:\s*(.+)$/);
    if (sm) { right = sm[1] ?? right; if (!label) label = sm[2] ?? ""; }
    const L = parseNode(left), R = parseNode(right);
    if (!L || !R) continue;
    const lid = reg(L), rid = reg(R);
    if (lid && rid && lid !== rid) edges.push({ from: lid, to: rid, label, dotted });
  }
  return { nodes, edges };
}

export function FlowPanel({ title, src, cap }: { title: string; src: string; cap?: string }) {
  if (!src) return null;
  const { nodes, edges } = parseFlow(src);
  if (!edges.length) return null;
  const outDeg: Record<string, number> = {}, inDeg: Record<string, number> = {};
  edges.forEach((e) => { outDeg[e.from] = (outDeg[e.from] || 0) + 1; inDeg[e.to] = (inDeg[e.to] || 0) + 1; });
  const used = new Set<FlowEdge>();
  const rows: FlowEdge[][] = [];
  for (const e of edges) {
    if (used.has(e)) continue;
    const chain: FlowEdge[] = [e]; used.add(e);
    let cur = e;
    while ((outDeg[cur.to] ?? 0) === 1 && (inDeg[cur.to] ?? 0) === 1) {
      const nxt = edges.find((x) => x.from === cur.to && !used.has(x));
      if (!nxt) break;
      chain.push(nxt); used.add(nxt); cur = nxt;
    }
    rows.push(chain);
  }
  const chip = (id: string) => {
    const n = nodes.get(id);
    if (!n) return null;
    const cls = n.kind === "decision" ? " decision" : n.kind === "db" ? " db" : n.kind === "start" ? " start" : "";
    return <span className={`flow-node${cls}`}>{n.label}</span>;
  };
  const arrow = (e: FlowEdge) => (
    <span className={`flow-arrow${e.dotted ? " dotted" : ""}`}>{e.dotted ? "┄▶" : "▶"}{e.label ? <span className="edge-label">{e.label}</span> : null}</span>
  );
  const body = rows.map((r, ri) => (
    <div className="edge-row" key={ri}>
      {r.map((e, i) => (
        <span key={i} style={{ display: "contents" }}>
          {i === 0 && chip(e.from)}
          {i === 0 && arrow(e)}
          {i === 0 && chip(e.to)}
          {i > 0 && arrow(e)}
          {i > 0 && chip(e.to)}
        </span>
      ))}
    </div>
  ));
  return (
    <div className="figpanel reveal">
      <div className="fighd"><b>{title}</b></div>
      <div className="figbd"><div className="edge-list">{body}</div></div>
      {cap ? <div className="figcap">{cap}</div> : null}
    </div>
  );
}
