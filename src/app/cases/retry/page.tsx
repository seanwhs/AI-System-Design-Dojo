import { readFileSync } from "node:fs";
import Drill from "./drill";
import { evidence, steps, postmortem, state } from "../../../data/retry-case";
export default function Page() {
  return <><h1>Incident drill: the rebuild that would not finish</h1><p>You are the incident commander. Read the evidence, then decide.</p>
    <Drill id="retry" evidence={evidence} steps={steps} postmortem={postmortem} diagrams={[state]} fix="Implementation: the gateway in the idempotency module." broken={readFileSync("src/lib/naive-agent.ts", "utf8")} /></>;
}
