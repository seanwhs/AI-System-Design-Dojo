import { readFileSync } from "node:fs";
import DrillPlayer from "@/components/drill-player";
import { CASES } from "@/lib/case-registry";

export const metadata = { title: "Incident drill: the rebuild that would not finish" };
export default function Page() {
  const c = CASES["retry"];
  if (!c) throw new Error("missing case");
  return <DrillPlayer id={c.id} evidence={c.evidence} steps={c.steps} postmortem={c.postmortem} diagrams={c.diagrams} fix={c.fix} broken={readFileSync("src/lib/naive-agent.ts", "utf8")} />;
}
