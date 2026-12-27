"use client";
/** Back-compat re-export: the diagram renderer moved to @/components/diagram. */
import Diagram from "@/components/diagram";
export default function Diagram_(props: { source: string; label?: string; caption?: string }) {
  return <Diagram {...props} />;
}
