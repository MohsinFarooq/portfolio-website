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

test("tapping a part of the stack brings its card into view", async ({ page }) => {
  await page.goto("/stack");
  await page.getByRole("button", { name: "Backend" }).tap();
  await expect(page.getByRole("button", { name: "Backend" })).toHaveAttribute("aria-pressed", "true");
  const middle = () =>
    page.locator("[data-scene=deck]").evaluate((el) => {
      const b = el.getBoundingClientRect();
      return Math.abs((b.top + b.bottom) / 2 - innerHeight / 2) / innerHeight;
    });
  await expect.poll(middle).toBeLessThan(0.15);
});

test.describe("sending", () => {
  test.use({ serviceWorkers: "block" });

  test("a failed send shows its message on screen", async ({ page, baseURL }) => {
    // Nothing leaves this computer.
    await page.route((url) => url.origin !== baseURL, (route) => route.abort());
    await page.goto("/contact");
    await page.getByLabel("Name").fill("Asha");
    await page.getByLabel("Email").fill("asha@example.com");
    await page.locator("textarea").fill("Hello there");
    await page.getByRole("button", { name: "Send message" }).tap();
    const alert = page.getByRole("main").getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(alert).toBeInViewport({ ratio: 1 });
    // It flies in where the page already is, and stays there while scrolling.
    await page.evaluate(() => scrollTo(0, 0));
    await expect(alert).toBeInViewport({ ratio: 1 });
    await page.getByRole("button", { name: "Close" }).tap();
    await expect(alert).toBeHidden();
  });
});

test("the form's errors fit the phone and start at the first field", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).tap();
  await expect(page.getByText("Please enter your name.")).toBeInViewport({ ratio: 1 });
  await expect(page.getByLabel("Name")).toBeFocused();
  await expect(page.getByText("Please write a message.")).toBeVisible();
  // One line around the field, not a focus ring around an error border.
  const line = await page.getByLabel("Name").evaluate((el) => {
    const s = getComputedStyle(el);
    return { same: s.outlineColor === s.borderTopColor, gap: parseFloat(s.outlineOffset) + parseFloat(s.borderTopWidth) };
  });
  expect(line).toEqual({ same: true, gap: 0 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
