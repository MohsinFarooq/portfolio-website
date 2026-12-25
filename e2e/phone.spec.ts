import { expect, test } from "@playwright/test";
import { pages } from "./pages";

for (const { path } of pages)
  test(`${path} fits the phone and draws its 3D`, async ({ page }) => {
    await page.goto(path);
    const scenes = page.locator("[data-scene]");
    for (let i = 0; i < (await scenes.count()); i++) {
      await scenes.nth(i).scrollIntoViewIfNeeded();
      await expect(scenes.nth(i)).toHaveAttribute("data-live", "true", { timeout: 15_000 });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

test("typing in the form doesn't zoom the page", async ({ page }) => {
  await page.goto("/contact");
  // iPhones zoom in on any field with text smaller than 16px.
  const sizes = await page.locator("input, textarea").evaluateAll((all) => all.map((el) => parseFloat(getComputedStyle(el).fontSize)));
  expect(sizes).toHaveLength(3);
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(16);
});

test("pictures and cards let a finger scroll the page, and only the badge doesn't", async ({ page }) => {
  await page.goto("/");
  const touch = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).touchAction);
  expect(await touch("[data-scene=football] canvas")).toBe("auto");
  expect(await touch("button[aria-label='Turn the badge over']")).toBe("none");
  await page.goto("/stack");
  expect(await touch("[data-scene=deck] canvas")).toBe("pan-y");
});

test("tapping the badge turns it over", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-scene=badge]")).toHaveAttribute("data-live", "true", { timeout: 15_000 });
  await page.waitForTimeout(500);
  const shot = () => page.locator("[data-scene=badge] canvas").evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const front = await shot();
  await page.getByRole("button", { name: "Turn the badge over" }).tap();
  await page.waitForTimeout(500);
  expect(await shot()).not.toBe(front);
});
