import { readFileSync } from "node:fs";
import DrillPlayer from "@/components/drill-player";
import { CASES } from "@/lib/case-registry";

export const metadata = { title: "Incident drill: the grounding regression" };
export default function Page() {
  const c = CASES["grounding"];
  if (!c) throw new Error("missing case");
  return <DrillPlayer id={c.id} evidence={c.evidence} steps={c.steps} postmortem={c.postmortem} diagrams={c.diagrams} fix={c.fix} broken={readFileSync("src/lib/naive-search.ts", "utf8")} />;
}
