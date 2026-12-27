import { createHash } from "node:crypto";
import { readdirSync, readFileSync, existsSync } from "node:fs";
export function inventory() {
  const files = readdirSync("out", { recursive: true, withFileTypes: true }).filter((e) => e.isFile())
    .map((e) => `${e.parentPath}/${e.name}`.replace(/^out\//, "")).filter((f) => f !== "BUILD_MANIFEST.json").sort();
  const routes = files.filter((f) => f.endsWith("index.html")).map((f) => "/" + f.slice(0, -"index.html".length));
  const nojekyll = existsSync("out/.nojekyll") ? createHash("sha256").update(readFileSync("out/.nojekyll")).digest("hex") : null;
  return { manifestVersion: 1, appVersion: JSON.parse(readFileSync("package.json", "utf8")).version,
    basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "", routes, routeCount: routes.length, assetCount: files.length, nojekyll };
}
