import { existsSync, readFileSync } from "node:fs";
import { inventory } from "./inventory.mjs";
const saved = JSON.parse(readFileSync("out/BUILD_MANIFEST.json", "utf8"));
const now = inventory(), errors = [];
for (const k of Object.keys(now)) if (JSON.stringify(now[k]) !== JSON.stringify(saved[k])) errors.push(`mismatch: ${k}`);
if (!now.nojekyll) errors.push("missing .nojekyll");
// Same-origin connection hints are not navigable links: they need no base path
// and resolve on any host. Next.js emits <link rel="preconnect" href="/"> when
// assetPrefix is relative and there are no preloadable font files, so drop them
// before scanning for asset URLs.
const HINTS = /<link\b[^>]*\brel=["'](?:preconnect|dns-prefetch)["'][^>]*>/g;
for (const route of now.routes) {
  const html = readFileSync(`out${route}index.html`, "utf8").replace(HINTS, "");
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    if (!url.startsWith(now.basePath + "/")) { errors.push(`${route}: ${url} lacks base path`); continue; }
    const p = "out" + url.slice(now.basePath.length);
    if (!existsSync(p.endsWith("/") ? p + "index.html" : p)) errors.push(`${route}: broken ${url}`);
  }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`verified ${now.routeCount} routes, ${now.assetCount} files`);
