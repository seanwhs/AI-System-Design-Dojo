import Drill from "../retry/drill";
import { evidence, steps, postmortem, diagrams } from "../../../data/queue-case";
export const metadata = { title: "Overload collapse: the launch that queued itself to death" };
export default function Page() {
  return <><h1>Incident drill: the queue that ate the launch</h1><p>A planned traffic spike meets a system with no designed refusal. Read the evidence, then decide.</p>
    <Drill id="queue" evidence={evidence} steps={steps} postmortem={postmortem} diagrams={diagrams} fix="Implementation: the admission gateway, class queues and typed refusals in the inference module (ADR-0008)." /></>;
}
