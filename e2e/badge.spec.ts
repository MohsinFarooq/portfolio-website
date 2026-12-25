import { expect, test, type Page } from "@playwright/test";

const grip = (page: Page) => page.getByRole("button", { name: "Turn the badge over" });
const centre = async (page: Page) => {
  const b = (await grip(page).boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

async function open(page: Page) {
  await page.goto("/");
  await expect(page.locator("[data-scene=badge]")).toHaveAttribute("data-live", "true", { timeout: 15_000 });
}

test("the badge stretches and comes back to rest", async ({ page }) => {
  await open(page);
  await page.waitForTimeout(6000);
  const rest = await centre(page);
  await page.mouse.move(rest.x, rest.y);
  await page.mouse.down();
  await page.mouse.move(rest.x, rest.y + 160, { steps: 10 });
  await page.waitForTimeout(400);
  expect((await centre(page)).y).toBeGreaterThan(rest.y + 100);
  await page.mouse.up();
  await page.waitForTimeout(6000);
  const end = await centre(page);
  expect(Math.hypot(end.x - rest.x, end.y - rest.y)).toBeLessThan(3);
});

test("the badge flips from the keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  const shot = () => page.locator("[data-scene=badge] canvas").evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.waitForTimeout(500);
  const front = await shot();
  await grip(page).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500);
  expect(await shot()).not.toBe(front);
});

test("the badge never covers the links around it", async ({ page }) => {
  await open(page);
  for (const link of [
    page.getByRole("link", { name: "Download CV" }),
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact" }),
    page.getByRole("banner").getByRole("link", { name: "LeetCode" }),
  ])
    await link.click({ trial: true });
});

test("the menu covers the badge on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const { x, y } = await centre(page);
  await page.getByRole("button", { name: "Open menu" }).click();
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest("nav[aria-label=Menu]"), [x, y])).toBe(true);
});

test("turning the phone mid-swing keeps the badge on screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(800);
  const b = (await grip(page).boundingBox())!;
  expect(b.x).toBeGreaterThanOrEqual(-12);
  expect(b.x + b.width).toBeLessThanOrEqual(856);
});
