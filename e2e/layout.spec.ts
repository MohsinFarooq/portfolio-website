import { expect, test } from "@playwright/test";
import { pages } from "./pages";

for (const { path } of pages)
  test(`${path} never scrolls sideways`, async ({ page }) => {
    await page.goto(path);
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}px`).toBeLessThanOrEqual(0);
    }
  });

test("the menu icon replaces the navigation at 1060px", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open menu" });
  const nav = page.getByRole("navigation", { name: "Main" });
  await page.setViewportSize({ width: 1061, height: 800 });
  await expect(nav).toBeVisible();
  await expect(menu).toBeHidden();
  await page.setViewportSize({ width: 1060, height: 800 });
  await expect(nav).toBeHidden();
  await expect(menu).toBeVisible();
});
