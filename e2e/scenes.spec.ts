import { expect, test, type Page } from "@playwright/test";

const box = (page: Page, name: string) => page.locator(`[data-scene="${name}"]`);

async function live(page: Page, name: string) {
  await box(page, name).scrollIntoViewIfNeeded();
  await expect(box(page, name)).toHaveAttribute("data-live", "true", { timeout: 15_000 });
}

/** The share of the canvas that has something drawn on it. */
const filled = (page: Page, name: string) =>
  box(page, name).locator("canvas").evaluate((c: HTMLCanvasElement) => {
    const { data } = c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
    let n = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i]) n++;
    return n / (data.length / 4);
  });

const scenes: Record<string, string[]> = {
  "/": ["mountains", "badge", "football", "book", "pen", "avatar-manfred", "avatar-sameer"],
  "/project": ["trophy", "weather", "qrTile"],
  "/stack": ["deck"],
  "/experience": ["trail"],
  "/contact": ["mail"],
};

for (const [path, names] of Object.entries(scenes))
  test(`${path} draws its scenes and has a still for each`, async ({ page }) => {
    await page.goto(path);
    for (const name of names) {
      await live(page, name);
      expect(await filled(page, name), name).toBeGreaterThan(0.02);
      expect(await box(page, name).locator("img").evaluate((i: HTMLImageElement) => i.decode().then(() => i.naturalWidth)), name).toBeGreaterThan(100);
    }
  });

test("scenes hold still with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/project");
  await live(page, "weather");
  await page.waitForTimeout(800);
  const shot = () => box(page, "weather").locator("canvas").evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const first = await shot();
  await page.waitForTimeout(1000);
  expect(await shot()).toBe(first);
});

test("visiting pages again and again doesn't use more memory", async ({ page }) => {
  await page.goto("/project");
  const use = () =>
    page.evaluate(() => {
      const { live, geometries, textures } = (window as unknown as { __scenes: Record<string, number> }).__scenes;
      return { live, geometries, textures };
    });
  const visit = async () => {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact" }).click();
    await live(page, "mail");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Projects" }).click();
    for (const name of scenes["/project"]) await live(page, name);
  };
  await visit();
  await visit();
  const early = await use();
  for (let i = 0; i < 8; i++) await visit();
  expect(await use()).toEqual(early);
});

test("a lost 3D context shows the still, then recovers", async ({ page }) => {
  await page.goto("/contact");
  await live(page, "mail");
  await page.evaluate(() => (window as unknown as { __scenes: { lose(): void } }).__scenes.lose());
  await expect(box(page, "mail")).toHaveAttribute("data-live", "false");
  await expect(box(page, "mail").locator("img")).toBeVisible();
  await expect(box(page, "mail")).toHaveAttribute("data-live", "true", { timeout: 10_000 });
});

test("without WebGL the still stays", async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.includes("webgl") ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest);
    } as typeof real;
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/project");
  await page.waitForTimeout(2500);
  await expect(box(page, "trophy")).toHaveAttribute("data-live", "false");
  await expect(box(page, "trophy").locator("img")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the journey label follows the picked stop and stays on screen", async ({ page }) => {
  const label = page.getByRole("status");
  const middle = async () => {
    await page.waitForTimeout(2200);
    const b = (await label.boundingBox())!;
    return b.x + b.width / 2;
  };
  await page.goto("/experience");
  await live(page, "trail");
  await page.getByRole("button", { name: /Sep 2022/ }).click();
  const before = await middle();
  await page.getByRole("button", { name: /^2023/ }).click();
  expect(await middle()).toBeGreaterThan(before + 40);
});

test("every journey label fits a 320px screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/experience");
  await live(page, "trail");
  const buttons = page.getByRole("group", { name: "Steps of the journey" }).getByRole("button");
  for (let i = 0; i < 5; i++) {
    await buttons.nth(i).click();
    await page.waitForTimeout(300);
    const b = (await page.getByRole("status").boundingBox())!;
    expect(b.x, `stop ${i}`).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width, `stop ${i}`).toBeLessThanOrEqual(320);
  }
});

test("the stack deck and the list stay in step", async ({ page }) => {
  await page.goto("/stack");
  await live(page, "deck");
  const pressed = page.getByRole("main").locator("button[aria-pressed=true]");
  const canvas = box(page, "deck").locator("canvas");
  await page.getByRole("button", { name: "Tools" }).click();
  await expect(pressed).toHaveText("Tools");
  await page.waitForTimeout(1200);
  const b = (await canvas.boundingBox())!;
  const x = b.x + b.width / 2;
  const y = b.y + b.height * 0.68;
  const drag = async (by: number) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + by, y, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(1200);
  };
  await drag(30);
  await expect(pressed).toHaveText("Tools");
  await drag(200);
  await expect(pressed).toHaveText("Frontend");
});

/** The edges of what is drawn, in page pixels, for the still and for the live scene. */
const edges = (page: Page, name: string) =>
  box(page, name).evaluate((el: HTMLElement) => {
    const canvas = el.querySelector("canvas")!;
    const img = el.querySelector("img")!;
    const c = canvas.getBoundingClientRect();
    const i = img.getBoundingClientRect();
    const [w, h] = [Math.round(c.width), Math.round(c.height)];
    const measure = (what: CanvasImageSource, x: number, y: number, dw: number, dh: number) => {
      const paper = document.createElement("canvas");
      [paper.width, paper.height] = [w, h];
      const pen = paper.getContext("2d")!;
      pen.drawImage(what, x, y, dw, dh);
      const { data } = pen.getImageData(0, 0, w, h);
      let [left, top, right, bottom] = [w, h, 0, 0];
      for (let py = 0; py < h; py++)
        for (let px = 0; px < w; px++)
          if (data[(py * w + px) * 4 + 3] > 90) [left, top, right, bottom] = [Math.min(left, px), Math.min(top, py), Math.max(right, px), Math.max(bottom, py)];
      return { left, top, right, bottom };
    };
    let [x, y, dw, dh] = [i.left - c.left, i.top - c.top, i.width, i.height];
    if (getComputedStyle(img).objectFit === "contain") {
      const k = Math.min(dw / img.naturalWidth, dh / img.naturalHeight);
      x += (dw - img.naturalWidth * k) / 2;
      y += (dh - img.naturalHeight * k) / 2;
      [dw, dh] = [img.naturalWidth * k, img.naturalHeight * k];
    }
    return { still: measure(img, x, y, dw, dh), live: measure(canvas, 0, 0, w, h) };
  });

for (const [width, height] of [[390, 844], [449, 900], [450, 900], [560, 900], [844, 390], [1024, 768], [1280, 800], [1440, 900]])
  test(`nothing jumps when the 3D replaces its still at ${width}×${height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    for (const [path, names] of Object.entries(scenes)) {
      await page.goto(path);
      for (const name of names) {
        await live(page, name);
        await page.waitForTimeout(300);
        const { still, live: real } = await edges(page, name);
        for (const side of ["left", "top", "right", "bottom"] as const)
          expect.soft(Math.abs(still[side] - real[side]), `${name}, ${side} edge`).toBeLessThanOrEqual(12);
      }
    }
  });
