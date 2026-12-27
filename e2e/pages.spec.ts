import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
const { routes } = JSON.parse(readFileSync("out/BUILD_MANIFEST.json", "utf8")) as { routes: string[] };
for (const route of routes.filter((r) => !/404|_not-found/.test(r))) {
  for (const scheme of ["light", "dark"] as const) {
    test(`${route} ${scheme}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("." + route, { waitUntil: "networkidle" });
      await expect(page.locator("h1")).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}
