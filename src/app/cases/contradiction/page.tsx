import { readFileSync } from "node:fs";
import Drill from "../retry/drill";
import { evidence, steps, postmortem, diagrams } from "../../../data/contradiction-case";
export default function Page() {
  return <><h1>Incident drill: the plan that changed back</h1><p>A long support session. Read the evidence, then decide.</p>
    <Drill id="contradiction" evidence={evidence} steps={steps} postmortem={postmortem} diagrams={diagrams} fix="The conflict-resolution code is the correction: reconcile facts by authority, then recency." broken={readFileSync("src/lib/memory.ts", "utf8")} /></>;
}
