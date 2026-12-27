import { defineConfig } from "@playwright/test";
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const chrome = process.env.CHROME_PATH;
export default defineConfig({
  testDir: "e2e",
  use: { baseURL: `http://localhost:4173${base}/`, ...(chrome ? { launchOptions: { executablePath: chrome } } : {}) },
  webServer: { command: "node scripts/serve.mjs", port: 4173 },
});
