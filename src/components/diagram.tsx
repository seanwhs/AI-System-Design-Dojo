"use client";
import { useEffect, useId, useState } from "react";

/** Render one mermaid diagram onto a light "paper" panel in both themes.
    Falls back to showing the mermaid source if rendering fails. */
export default function Diagram({ source, label, caption }: { source: string; label?: string | undefined; caption?: string | undefined }) {
  const id = "d" + useId().replace(/\W/g, "");
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let live = true;
    void import("mermaid").then(async ({ default: m }) => {
      m.initialize({
        startOnLoad: false,
        theme: "base",
        themeVariables: {
          background: "#ffffff", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif", fontSize: "15px",
          primaryColor: "#eceafd", primaryTextColor: "#17151f", primaryBorderColor: "#8d86d9",
          secondaryColor: "#f0eef7", tertiaryColor: "#f7f6fb", lineColor: "#6f6a9c", textColor: "#17151f",
          mainBkg: "#ffffff", nodeBorder: "#8d86d9", clusterBkg: "#f7f6fb", clusterBorder: "#d7d3e6",
          edgeLabelBackground: "#ffffff", labelBackground: "#ffffff",
          altBackground: "#f0eef7", actorBkg: "#eceafd", actorBorder: "#8d86d9", actorTextColor: "#17151f",
          signalColor: "#3f3a63", signalTextColor: "#3f3a63", noteBkgColor: "#fef7e6", noteBorderColor: "#d8b96a",
          activationBkgColor: "#e7f6ff", sequenceNumberColor: "#ffffff",
        },
        flowchart: { useMaxWidth: true },
        sequence: { useMaxWidth: true },
      });
      const out = (await m.render(id, source)).svg;
      if (live) setSvg(out);
    }).catch(() => { if (live) setSvg(""); });
    return () => { live = false; };
  }, [source, id]);
  return <figure className="figure">
    {label ? <div className="figure-head" aria-hidden>{label}</div> : null}
    <div className="figure-paper">
      {svg
        ? <div tabIndex={0} role="img" aria-label={label ?? caption ?? "Architecture diagram"} dangerouslySetInnerHTML={{ __html: svg }} />
        : <pre tabIndex={0}>{source}</pre>}
    </div>
    {caption ? <figcaption>{caption}</figcaption> : null}
  </figure>;
}

export interface FigureSpec { src: string; label: string; cap?: string }

/** A labeled gallery of diagrams with captions. */
export function Figures({ items }: { items: FigureSpec[] }) {
  return <>{items.map((f) => <Diagram key={f.label} source={f.src} label={f.label} caption={f.cap} />)}</>;
}
