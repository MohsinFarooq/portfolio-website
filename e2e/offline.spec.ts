import { expect, test, type Page } from "@playwright/test";
import { pages } from "./pages";

async function visitThenLoseConnection(page: Page) {
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await page.context().setOffline(true);
}

test("every page opens offline after one visit to Home", async ({ page }) => {
  await visitThenLoseConnection(page);
  for (const { path, heading } of pages) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
  await page.goto("/missing");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("You’re offline");
});

test("links and 3D work offline, and the form explains itself", async ({ page }) => {
  await visitThenLoseConnection(page);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Let’s talk");
  await expect(page.getByText(/You’re offline, so the form/)).toBeVisible();
  await expect(page.locator("[data-scene=mail]")).toHaveAttribute("data-live", "true", { timeout: 15_000 });
});

test("a half-written message survives losing and regaining the connection", async ({ page }) => {
  await page.goto("/contact");
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await page.getByRole("textbox", { name: "Message" }).fill("Hello Mohsin");
  await page.context().setOffline(true);
  await expect(page.getByRole("button", { name: "Send message" })).toBeDisabled();
  await page.context().setOffline(false);
  await expect(page.getByRole("button", { name: "Send message" })).toBeEnabled();
  await page.waitForTimeout(1000);
  await expect(page.getByRole("textbox", { name: "Message" })).toHaveValue("Hello Mohsin");
});

test("the app can be installed", async ({ page, request }) => {
  await page.goto("/");
  const href = (await page.locator("link[rel=manifest]").getAttribute("href"))!;
  const manifest = await (await request.get(href)).json();
  expect(manifest).toMatchObject({ id: "/", start_url: "/", name: "Mohsin Farooq", display: "standalone", background_color: "#0A1113" });
  expect(manifest.icons.map((i: { sizes: string; purpose: string }) => `${i.sizes} ${i.purpose}`).sort()).toEqual(["192x192 any", "192x192 maskable", "512x512 any", "512x512 maskable"]);
  const apple = (await page.locator("link[rel=apple-touch-icon]").getAttribute("href"))!;
  for (const { src, sizes } of [...manifest.icons, { src: apple, sizes: "180x180" }]) {
    const size = await page.evaluate(async (src) => {
      const i = new Image();
      i.src = src;
      await i.decode();
      return `${i.naturalWidth}x${i.naturalHeight}`;
    }, src);
    expect(size, src).toBe(sizes);
  }
});

test("the app icon is a light M on a dark tile", async ({ page, request }) => {
  // Macs and iPhones can darken app icons, which hides a dark M.
  await page.goto("/");
  const { icons } = await (await request.get("/manifest.webmanifest")).json();
  const apple = (await page.locator("link[rel=apple-touch-icon]").getAttribute("href"))!;
  for (const src of [...icons.map((i: { src: string }) => i.src), apple]) {
    const { tile, mark } = await page.evaluate(async (src) => {
      const i = new Image();
      i.src = src;
      await i.decode();
      const c = document.createElement("canvas");
      c.width = c.height = 100;
      const x = c.getContext("2d")!;
      x.drawImage(i, 0, 0, 100, 100);
      const light = (px: number, py: number) => x.getImageData(px, py, 1, 1).data.slice(0, 3).reduce((a, b) => a + b) / 3;
      return { tile: light(50, 10), mark: Math.max(...Array.from({ length: 100 }, (_, px) => light(px, 50))) };
    }, src);
    expect(tile, `${src} tile`).toBeLessThan(60);
    expect(mark, `${src} M`).toBeGreaterThan(180);
  }
});

test("the offline download stays small", async ({ page, request }) => {
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  const urls = await page.evaluate(async () => {
    const name = (await caches.keys()).find((k) => k.includes("precache"))!;
    return (await (await caches.open(name)).keys()).map((r) => r.url);
  });
  let bytes = 0;
  for (const url of urls) bytes += (await (await request.get(url)).body()).length;
  console.log(`offline download: ${urls.length} files, ${Math.round(bytes / 1024)} KB unpacked`);
  expect(bytes).toBeLessThan(2.5 * 1024 * 1024);
});
