import type { Grid } from "@/components/grids";
export const depth: [string, string[]][] = [
  ["Where the gap is", ["An effect in another system and your record of it cannot normally be committed in one transaction. A crash between them leaves the outcome unknown.", "If the effect and the key live in the same database, write both in one transaction and the gap closes.", "To publish an event with a database change, write it to an outbox table in the same transaction. The relay may send twice, so consumers deduplicate."]],
  ["Key lifetime and scope", ["Scope keys by tenant and operation. Keep them longer than the longest possible retry, including queue redelivery and manual replay.", "For illustration, a queue that redelivers for 4 days is not covered by a 24 hour key."]],
  ["Compensation is not undo", ["A refund offsets a charge but both stay visible. Some effects, such as a sent email, have no compensation, so require approval before them."]],
];
export const grids: Grid[] = [
  { title: "Alternatives", head: ["Approach", "Choose when", "Cost", "Breaks when"], rows: [
    ["Naturally idempotent write", "Set a value to a target state", "Lowest", "Order of writes matters"],
    ["Unique constraint", "Effect is in your database", "Low", "Effect is external"],
    ["Key at the gateway", "Many tools behind one path", "A store to operate", "Tool ignores the key and cannot be queried"],
    ["Transactional outbox", "Change plus event", "Relay process", "Consumers do not deduplicate"],
    ["Durable workflow engine", "Long multi-step runs", "Platform to operate", "Activities are not idempotent"]] },
  { title: "Threat model", head: ["Threat", "Control", "Residual risk"], rows: [
    ["Guessed or reused key", "Scope by tenant, authorize every call", "Compromised caller"],
    ["Same key, new arguments", "Compare a canonical fingerprint", "Fingerprint omits a relevant field"],
    ["Key flooding", "Quotas and expiry", "Legitimate bursts"],
    ["Receipt leaks data", "Store references, encrypt, limit retention", "Store operator access"]] },
  { title: "Failure runbook", head: ["Symptom", "Detect", "Contain", "Recover"], rows: [
    ["Stuck pending", "Age of pending records", "Block re-run", "Mark unknown, reconcile"],
    ["Duplicate effect", "Target system audit", "Disable tool", "Compensate, fix key scope"],
    ["Key store down", "Health and error rate", "Fail closed for writes", "Restore, then reconcile"]] },
];
