/** Whole-corpus search index for the ⌘K overlay. Built lazily on first open;
 *  every entry is a plain object so it can be serialized into the client bundle. */
import { moduleOrder, MODULE_META } from "@/data/meta";
import { FOUNDATIONS, FOUNDATION_TERMS } from "@/data/foundations";
import { QUIZ, QUIZ_TOPICS } from "@/data/quiz";
import { ADRS } from "@/data/adrs";
import { CAPSTONES } from "@/data/capstones";
import { CLAIMS } from "@/data/claims";
import { CALCS } from "@/lib/calculators";
import { BOOKS } from "@/lib/search";
import { CASES, CASE_META } from "@/lib/case-registry";
import { CATALOG } from "@/internals/catalog";

export interface SearchEntry { t: string; b: string; where: string; href: string }

export function buildSearchIndex(): SearchEntry[] {
  const idx: SearchEntry[] = [];
  const add = (t: string, b: string, where: string, href: string) =>
    idx.push({ t, b: String(b).slice(0, 220), where, href });

  FOUNDATIONS.forEach((u) => add(u.title, u.summary, "Foundations", "/foundations/"));
  moduleOrder.forEach((id) => {
    const meta = MODULE_META[id];
    const bk = BOOKS[id];
    if (!meta || !bk) return;
    add(meta.title, meta.subtitle + " — " + bk.summary, "Hall · " + meta.title, `/halls/${id}/`);
    bk.concepts.forEach((c) => add(c.term, c.plain, "Key term · " + meta.title, `/halls/${id}/`));
    (bk.patterns ?? []).forEach((p) => add(p.name, p.problem + " " + p.move, "Pattern · " + meta.title, `/halls/${id}/`));
    (bk.interview ?? []).forEach((qa) => add(qa.q, qa.a, "Interview · " + meta.title, `/halls/${id}/`));
  });
  ADRS.forEach((a) => add(`ADR-${a.id} — ${a.title}`, a.context[0] ?? "", "Decision record", `/adr/${a.slug}/`));
  Object.keys(CASES).forEach((id) => { const m = CASE_META[id]; if (m) add(m.title, m.subtitle, "Incident drill", `/drills/${id}/`); });
  Object.values(CAPSTONES).forEach((cp) => add(cp.title, cp.brief, "Capstone", "/capstones/"));
  CLAIMS.forEach((cl) => add(cl.claim.slice(0, 90), cl.claim, "Verified claim", "/about/"));
  Object.entries(CALCS).forEach(([id, c]) => add(c.title, c.notes, "Calculator", `/labs/${id}/`));
  add("Pattern Lab — k-NN playground", "Place fruit points, choose k, watch the decision boundary move.", "Lab", "/labs/");
  add("Bias Simulator", "Skew the dataset and watch per-class recall collapse while accuracy smiles.", "Lab", "/labs/");
  add("Threshold Explorer", "Slide the decision threshold; watch precision trade against recall.", "Lab", "/labs/");
  add("Rule Chatbot", "First match wins. Wildcards, fallbacks and transparency.", "Lab", "/labs/");
  add("KV-cache lab", "2 × layers × kv-heads × head-dim × bytes per token — do the memory math.", "Lab", "/labs/kv-cache/");
  add("Trade-off arena", "Sixteen engineering standoffs with the boundary to measure.", "Arena", "/arena/");
  add("Design grader", "A 12-dimension rubric scored by consecutive levels.", "Grader", "/grader/");
  add("Failure playbook", "Symptom → cause → fix rows for every hall.", "Playbook", "/playbook/");
  add("Field guide", "Match a production symptom to likely causes and first moves.", "Field guide", "/field-guide/");
  CATALOG.forEach((l) => add(l.title, `Animated lesson · ${l.minutes} min`, "Data internals", `/internals/${l.id}/`));
  add("Learning paths", "Role-based routes through chapters and drills.", "Paths", "/paths/");
  FOUNDATION_TERMS.forEach((t) => add(t.term, t.plain, "Glossary", "/glossary/"));
  moduleOrder.forEach((id) => { const bk = BOOKS[id]; if (bk) bk.concepts.forEach((c) => add(c.term, c.plain, "Glossary", "/glossary/")); });
  Object.values(QUIZ_TOPICS).forEach((t) => add(t.label, t.description, "Grading hall", "/grading/"));
  QUIZ.slice(0, 6).forEach((q) => add(q.prompt.slice(0, 80), q.rationale, "Grading hall", "/grading/"));
  return idx;
}

export function searchEntries(index: SearchEntry[], query: string, limit = 14): SearchEntry[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored: Array<[number, SearchEntry]> = [];
  for (const e of index) {
    const k = (e.t + " " + e.b).toLowerCase();
    let s = 0;
    for (const t of terms) {
      if (e.t.toLowerCase().includes(t)) s += 3;
      if (k.includes(t)) s += 1;
    }
    if (s > 0) scored.push([s, e]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  return scored.slice(0, limit).map((x) => x[1]);
}
