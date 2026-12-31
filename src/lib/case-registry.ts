/** Registry of the five incident drills. Pure data imports so both client
 *  and server components can use it; broken-code exhibits are attached by
 *  the page (server) via fs. */
import * as retry from "@/data/retry-case";
import * as grounding from "@/data/grounding-case";
import * as contradiction from "@/data/contradiction-case";
import * as drift from "@/data/drift-case";
import * as queue from "@/data/queue-case";

export interface CaseMetaInfo { title: string; subtitle: string; icon: string }

export interface CaseData {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  evidence: string;
  steps: [string, string[], number, string][];
  postmortem: [string, string][];
  /** mermaid/state strings rendered as flow panels */
  diagrams: string[];
  fix: string;
  broken?: string;
  hall: string;
}

const RAW: Record<string, Omit<CaseData, "id" | "title" | "subtitle" | "icon">> = {
  retry: {
    evidence: retry.evidence, steps: retry.steps, postmortem: retry.postmortem,
    diagrams: [retry.state], fix: "Implementation: the gateway in the idempotency module.",
    hall: "idempotency",
  },
  grounding: {
    evidence: grounding.evidence, steps: grounding.steps, postmortem: grounding.postmortem,
    diagrams: grounding.diagrams, fix: "Implementation: the version guard and recall gate in the retrieval module.",
    hall: "retrieval",
  },
  contradiction: {
    evidence: contradiction.evidence, steps: contradiction.steps, postmortem: contradiction.postmortem,
    diagrams: contradiction.diagrams, fix: "The conflict-resolution code is the correction: reconcile facts by authority, then recency.",
    hall: "retrieval",
  },
  drift: {
    evidence: drift.evidence, steps: drift.steps, postmortem: drift.postmortem,
    diagrams: drift.diagrams, fix: "Implementation: the memory authority ordering and compaction tests in the retrieval module, plus the score-sample alerts in observability.",
    hall: "evals",
  },
  queue: {
    evidence: queue.evidence, steps: queue.steps, postmortem: queue.postmortem,
    diagrams: queue.diagrams, fix: "Implementation: the admission gateway, class queues and typed refusals in the inference module (ADR-0008).",
    hall: "inference",
  },
};

export const CASE_META: Record<string, CaseMetaInfo> = {
  retry: { title: "The destructive retry", subtitle: "An agent repeats a wipe because a timeout means unknown", icon: "💥" },
  grounding: { title: "The grounding regression", subtitle: "Citations that point nowhere, caught by sampled judgement", icon: "🪞" },
  contradiction: { title: "The contradiction", subtitle: "A compaction change resurrects superseded claims", icon: "⚔️" },
  drift: { title: "The silent drift", subtitle: "Upstream model change, green dashboards, wrong answers", icon: "🌊" },
  queue: { title: "The overload collapse", subtitle: "The queue that hides overload until the tail falls off", icon: "🪃" },
};

export const CASES: Record<string, CaseData> = Object.fromEntries(
  Object.entries(RAW).map(([id, data]) => {
    const meta = CASE_META[id];
    if (!meta) throw new Error(`missing CASE_META for ${id}`);
    return [id, { ...data, title: meta.title, subtitle: meta.subtitle, icon: meta.icon, id }];
  }),
);

export const CASE_IDS = Object.keys(CASES);
