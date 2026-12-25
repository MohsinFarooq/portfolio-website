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

test("the journey label never touches the introduction", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/experience");
  await expect(page.locator("[data-scene=trail]")).toHaveAttribute("data-live", "true", { timeout: 15_000 });
  for (const width of [320, 390, 449, 450, 601, 768, 844, 1024, 1060, 1061, 1100, 1199, 1200, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForTimeout(250);
    const gap = await page.evaluate(() => {
      const label = document.querySelector("main [role=status]")!.getBoundingClientRect();
      const text = document.createRange();
      text.selectNodeContents(document.querySelector("h1 + p")!);
      const gaps = [...text.getClientRects()].map((r) => Math.max(label.left - r.right, r.left - label.right, label.top - r.bottom, r.top - label.bottom));
      return Math.min(...gaps);
    });
    expect(gap, `at ${width}px`).toBeGreaterThanOrEqual(8);
  }
});

for (const { path } of pages)
  test(`${path} keeps its content together on a very wide screen`, async ({ page }) => {
    await page.setViewportSize({ width: 2560, height: 1300 });
    await page.goto(path);
    const logo = (await page.getByRole("link", { name: "Mohsin Farooq, home" }).boundingBox())!;
    const last = (await page.getByRole("banner").getByRole("link", { name: "LeetCode" }).boundingBox())!;
    const heading = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
    expect(last.x + last.width - logo.x).toBeLessThanOrEqual(1401);
    expect(Math.abs(heading.x - logo.x)).toBeLessThanOrEqual(1);
    expect(heading.height, "heading on one line").toBeLessThan(100);
  });

for (const [width, height] of [[568, 320], [667, 375], [844, 390], [932, 430]])
  test(`a sideways phone (${width}×${height}) opens with the introduction beside the badge`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator("[data-scene=badge]")).toHaveAttribute("data-live", "true", { timeout: 15_000 });
    await page.waitForTimeout(500);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeInViewport({ ratio: 1 });
    const badge = (await page.getByRole("button", { name: "Turn the badge over" }).boundingBox())!;
    const intro = (await heading.locator("+ p").boundingBox())!;
    expect(badge.y + badge.height).toBeLessThanOrEqual(height);
    expect(intro.x + intro.width).toBeLessThanOrEqual(badge.x);
  });
