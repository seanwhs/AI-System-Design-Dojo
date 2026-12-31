import { readFileSync } from "node:fs";
import HallView from "@/components/hall-view";
import { FIGS } from "@/data/figs";
import { MODULE_EXTRAS } from "@/data/module-extras";
import { MODULE_LONG, moduleOrder } from "@/data/meta";
import { BOOKS } from "@/lib/search";
import { ADRS } from "@/data/adrs";
import { CLAIMS } from "@/data/claims";

type Deep = { depth: [string, string[]][]; grids: { title: string; head: string[]; rows: string[][] }[] } & Record<string, unknown>;
type Base = { diagrams?: string[]; diagram?: string; sections: [string, string[]][]; prompt?: string } & Record<string, unknown>;

const BASE_MODULES = {
  "control-plane": () => import("@/data/control-plane"),
  retrieval: () => import("@/data/retrieval"),
  agents: () => import("@/data/agents"),
  idempotency: () => import("@/data/idempotency"),
  inference: () => import("@/data/inference"),
  evals: () => import("@/data/evals"),
  security: () => import("@/data/security"),
  economics: () => import("@/data/economics"),
  observability: () => import("@/data/observability"),
} as const;

const DEEP_MODULES = {
  "control-plane": () => import("@/data/control-plane-deep"),
  retrieval: () => import("@/data/retrieval-deep"),
  agents: () => import("@/data/agents-deep"),
  idempotency: () => import("@/data/idempotency-deep"),
  inference: () => import("@/data/inference-deep"),
  evals: () => import("@/data/evals-deep"),
  security: () => import("@/data/security-deep"),
  economics: () => import("@/data/economics-deep"),
  observability: () => import("@/data/observability-deep"),
} as const;

export function hallMetadata(id: string) {
  return { title: MODULE_LONG[id] ?? id };
}

/** Server component: assembles every data layer for one hall and renders
 *  the snapshot-style hall view. Both /halls/[id]/ and /modules/[id]/ use it. */
export default async function HallPage({ id }: { id: string }) {
  const [base, deep] = await Promise.all([BASE_MODULES[id as keyof typeof BASE_MODULES](), DEEP_MODULES[id as keyof typeof DEEP_MODULES]()]);
  const rawBase = base as unknown as Base;
  const d = deep as unknown as Deep;
  const extras = MODULE_EXTRAS[id];
  const book = BOOKS[id];
  if (!book) throw new Error(`no book for hall ${id}`);
  // some base modules export a single `diagram` string instead of `diagrams`
  const baseDiagrams = rawBase.diagrams ?? (rawBase.diagram ? [rawBase.diagram] : []);

  const extraDiagrams: string[] = [];
  if (extras?.extraDiagram === "extraDiagrams") {
    const ex = (base as unknown as { extraDiagrams?: string[] }).extraDiagrams;
    if (ex) extraDiagrams.push(...ex);
  } else if (extras?.extraDiagram && extras.extraDiagram in d) {
    const ex = (d as Record<string, unknown>)[extras.extraDiagram];
    if (typeof ex === "string") extraDiagrams.push(ex);
  }

  const adrs = ADRS.filter((a) => a.modules.includes(id)).map((a) => ({ id: String(a.id), slug: a.slug, title: a.title }));
  const claimCount = CLAIMS.filter((c) => c.module === id).length;

  let python: { title: string; code: string } | undefined;
  if (extras) {
    try { python = { title: extras.pythonTitle, code: readFileSync(extras.pyFile, "utf8") }; } catch { /* optional */ }
  }
  let code: { title: string; code: string } | undefined;
  if (extras) {
    try { code = { title: extras.codeTitle, code: readFileSync(extras.codeFile, "utf8") }; } catch { /* optional */ }
  }

  const special = id === "retrieval" ? "hybrid" : id === "idempotency" ? "retry" : "";

  return <HallView
    id={id}
    book={book}
    baseDiagrams={baseDiagrams}
    baseSections={rawBase.sections}
    depth={d.depth}
    grids={d.grids}
    prompt={rawBase.prompt ?? ""}
    extraDiagrams={extraDiagrams}
    figures={FIGS[id] ?? []}
    adrs={adrs}
    python={python ?? { title: "Python mirror", code: "" }}
    code={code ?? { title: "Code", code: "" }}
    promptTitle={extras?.promptTitle ?? "Answer prompt"}
    reading={extras?.reading ?? []}
    special={special}
    claimCount={claimCount}
  />;
}

export const HALL_IDS = moduleOrder;
