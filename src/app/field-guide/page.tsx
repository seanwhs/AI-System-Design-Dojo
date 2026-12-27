import Link from "next/link";

export const metadata = { title: "Failure field guide", description: "Common production AI symptoms, likely causes, first containment moves and a pilot-to-production checklist." };
// symptom, likely cause, first move, chapter slug, chapter name
const guide = [
  ["Answers changed, but nobody deployed code", "A prompt, model alias or index moved outside the release process", "Pin versions, record them on every trace, roll back the pointer", "control-plane", "Control plane"],
  ["Confident answers cite the wrong document", "Retrieval missed or returned stale passages", "Inspect retrieved passages before touching the prompt", "retrieval", "Retrieval"],
  ["An agent loops and the bill climbs", "The model decides when to stop", "Enforce step, time and spend limits in code", "agents", "Agents"],
  ["A customer is charged or emailed twice", "A retry repeated a side effect", "Pause retries for that tool, reconcile, then add idempotency keys", "idempotency", "Idempotency"],
  ["Latency collapses at peak", "Work is admitted faster than it can be served", "Cap the queue and reject early with a clear reason", "inference", "Inference"],
  ["A release passes the demo and fails users", "No gate covered the affected slice", "Add the failing cases to the golden set and block on them", "evals", "Evaluation"],
  ["Retrieved text makes the assistant act", "Untrusted content shares a channel with instructions", "Revoke the tool scope and check authorization outside the model", "security", "Security"],
  ["Spend grows faster than usage", "Retries, long context or routing drift", "Break down cost per successful task by route and tenant", "economics", "Economics"],
  ["Dashboards are green while users complain", "Failures return HTTP 200", "Sample outputs and define what a good response is", "observability", "Observability"],
] as const;
const ready = [
  ["Ownership", "Every prompt, model and index has a named owner and a tested rollback."],
  ["Authority", "Each tool has a scope enforced by code, and risky actions need human approval."],
  ["Evidence", "A release gate with written thresholds runs before every change."],
  ["Failure", "Timeouts, retries, overload and provider outage each have a decided behaviour."],
  ["Operations", "On-call can see versions, cost and quality, and has rehearsed one incident."],
] as const;
export default function FieldGuide() {
  return <>
    <h1>Failure field guide</h1>
    <p className="lede">Start from what you can see. Each entry gives a likely cause, a first containment move and the chapter that explains the fix. These are starting hypotheses, so confirm with your own traces.</p>
    <h2>Symptoms</h2>
    {guide.map(([s, c, m, slug, name]) => <details key={s} name="symptom"><summary>{s}</summary>
      <p><strong>Likely cause:</strong> {c}.</p><p><strong>First move:</strong> {m}.</p>
      <p><Link href={`/modules/${slug}/`}>Read the {name} chapter</Link></p></details>)}
    <h2>Pilot-to-production checklist</h2>
    <p>If you cannot show evidence for a line, treat it as not done.</p>
    <div>{ready.map(([t, d]) => <label key={t} className="check"><input type="checkbox" /><span><strong>{t}.</strong> {d}</span></label>)}</div>
  </>;
}
