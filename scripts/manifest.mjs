import { writeFileSync } from "node:fs";
import { inventory } from "./inventory.mjs";
const manifest = { ...inventory(), builtAt: new Date().toISOString(), commit: process.env.GITHUB_SHA ?? null };
writeFileSync("out/BUILD_MANIFEST.json", JSON.stringify(manifest, null, 2));
