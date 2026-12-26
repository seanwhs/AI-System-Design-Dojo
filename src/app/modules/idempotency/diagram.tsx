"use client";
import { useEffect, useId, useState } from "react";
export default function Diagram({ source }: { source: string }) {
  const id = "d" + useId().replace(/\W/g, "");
  const [svg, setSvg] = useState("");
  useEffect(() => { void import("mermaid").then(async ({ default: m }) => {
    m.initialize({ startOnLoad: false, theme: "neutral", flowchart: { useMaxWidth: false } });
    setSvg((await m.render(id, source)).svg);
  }).catch(() => setSvg("")); }, [source, id]);
  return svg ? <div tabIndex={0} className="bg-white overflow-x-auto" role="img" aria-label={source} dangerouslySetInnerHTML={{ __html: svg }} /> : <pre tabIndex={0} className="overflow-x-auto">{source}</pre>;
}
