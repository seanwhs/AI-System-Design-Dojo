// Warns about old checks and about links on module pages that back no checked claim. Never fails the build.
import { readFileSync } from "node:fs";
const reg = readFileSync("src/data/claims.ts", "utf8");
for (const [, date] of reg.matchAll(/checked = "(\d{4}-\d\d-\d\d)"/g))
  if (Date.now() - Date.parse(date) > 90 * 864e5) console.warn(`::warning::claim checks from ${date} are over 90 days old`);
const known = new Set(reg.match(/https:\/\/[^"]+/g));
for (const m of ["control-plane", "retrieval", "agents", "idempotency", "inference", "evals", "security", "economics", "observability"])
  for (const [, url] of readFileSync(`src/app/modules/${m}/page.tsx`, "utf8").matchAll(/href="(https:[^"]+)"/g))
    if (!known.has(url)) console.warn(`::warning::${m}: no checked claim for ${url}`);
