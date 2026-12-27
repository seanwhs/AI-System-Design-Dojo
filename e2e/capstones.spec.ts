import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { CAPSTONES } from "../src/data/capstones";
for (const id of Object.keys(CAPSTONES)) {
  test(`${id} reference renders`, async ({ page }) => {
    await page.goto(`./capstones/${id}/`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Show reference design" }).click();
    await expect(page.locator("[role=img] svg")).toBeVisible();
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze()).violations).toEqual([]);
  });
}
