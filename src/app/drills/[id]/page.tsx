import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readFileSync } from "node:fs";
import DrillPlayer from "@/components/drill-player";
import { CASES, CASE_IDS } from "@/lib/case-registry";

export const dynamicParams = false;
export function generateStaticParams() { return CASE_IDS.map((id) => ({ id })); }

const TITLES: Record<string, string> = {
  retry: "The destructive retry", grounding: "The grounding regression",
  contradiction: "The contradiction", drift: "The silent drift", queue: "The overload collapse",
};
const BROKEN: Record<string, string | undefined> = {
  retry: "src/lib/naive-agent.ts", grounding: "src/lib/naive-search.ts",
  contradiction: "src/lib/memory.ts", drift: "src/lib/memory.ts",
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: TITLES[id] ?? "Incident drill" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = CASES[id];
  if (!c) notFound();
  const brokenKey = BROKEN[id];
  let broken = "";
  if (brokenKey) { try { broken = readFileSync(brokenKey, "utf8"); } catch { /* optional */ } }
  return <DrillPlayer id={c.id} evidence={c.evidence} steps={c.steps} postmortem={c.postmortem} diagrams={c.diagrams} fix={c.fix} broken={broken} />;
}
