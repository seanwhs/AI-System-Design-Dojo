import { readFileSync } from "node:fs";
import Drill from "../retry/drill";
import { evidence, steps, postmortem, diagrams } from "../../../data/grounding-case";
export default function Page() {
  return <><h1>Incident drill: the $47K grounding regression</h1><p>A fictional multi-tenant support copilot. Read the evidence, then decide.</p>
    <Drill id="grounding" evidence={evidence} steps={steps} postmortem={postmortem} diagrams={diagrams} fix="Implementation: the version guard and recall gate in the retrieval module." broken={readFileSync("src/lib/naive-search.ts", "utf8")} /></>;
}
