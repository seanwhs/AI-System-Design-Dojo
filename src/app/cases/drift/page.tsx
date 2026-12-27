import { readFileSync } from "node:fs";
import Drill from "../retry/drill";
import { evidence, steps, postmortem, diagrams } from "../../../data/drift-case";
export const metadata = { title: "Silent drift: the compaction that forgot" };
export default function Page() {
  return <><h1>Incident drill: the correction that quietly disappeared</h1><p>A support answerer with long conversations. Read the evidence, then decide. The failure returns HTTP 200 the whole time.</p>
    <Drill id="drift" evidence={evidence} steps={steps} postmortem={postmortem} diagrams={diagrams} fix="Implementation: the memory authority ordering and compaction tests in the retrieval module, plus the score-sample alerts in observability." broken={readFileSync("src/lib/memory.ts", "utf8")} /></>;
}
