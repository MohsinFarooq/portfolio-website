/**
 * Saves the still images that show before the 3D loads, and in place of it.
 *   npm run build && npm run stills
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const PORT = 4518;
const OUT = "public/images/stills";
const SQUARE = ["trophy", "weather", "qrTile", "football", "book", "pen", "mail"];
const pages = [
  { path: "/", names: ["mountains", "badge", "football", "book", "pen", "avatar-manfred", "avatar-sameer"] },
  { path: "/project", names: ["trophy", "weather", "qrTile"] },
  { path: "/stack", names: ["deck"] },
  { path: "/experience", names: ["trail"] },
  { path: "/contact", names: ["mail"] },
];
const TWO_SIZES = ["mountains", "badge", "deck", "trail"];

mkdirSync(OUT, { recursive: true });
const server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], { stdio: "ignore" });
const browser = await chromium.launch(process.platform === "darwin" ? { args: ["--use-angle=metal", "--enable-gpu"] } : {});

async function save(path, names, viewport, suffix) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await page.goto(`http://localhost:${PORT}${path}`);
  for (const name of names) {
    const box = page.locator(`[data-scene="${name}"]`);
    // Pictures fit any space when their still is square.
    if (SQUARE.includes(name)) await box.evaluate((el) => (el.style.cssText = "width:380px;height:380px"));
    await box.scrollIntoViewIfNeeded();
    await box.and(page.locator("[data-live=true]")).waitFor({ timeout: 20_000 });
    await page.waitForTimeout(1200);
    const data = await box.locator("canvas").evaluate((canvas, isBadge) => {
      if (!isBadge) return canvas.toDataURL("image/webp", 0.82);
      // Only the strip around the badge: 400 page pixels wide, 640 tall.
      const scale = canvas.width / canvas.clientWidth;
      const middle = canvas.clientWidth > 1060 ? 0.775 : 0.5;
      const strip = document.createElement("canvas");
      strip.width = 400 * scale;
      strip.height = 640 * scale;
      strip.getContext("2d").drawImage(canvas, canvas.clientWidth * scale * middle - strip.width / 2, 0, strip.width, strip.height, 0, 0, strip.width, strip.height);
      return strip.toDataURL("image/webp", 0.82);
    }, name === "badge");
    const file = Buffer.from(data.split(",")[1], "base64");
    writeFileSync(`${OUT}/${name}${suffix}.webp`, file);
    console.log(`${name}${suffix}.webp ${Math.round(file.length / 1024)} KB`);
  }
  await page.close();
}

try {
  for (let i = 0; ; i++) {
    if (await fetch(`http://localhost:${PORT}`).then((r) => r.ok, () => false)) break;
    if (i > 60) throw new Error("The site didn't start. Run `npm run build` first.");
    await new Promise((r) => setTimeout(r, 250));
  }
  await Promise.all(
    pages.flatMap(({ path, names }) => {
      const wide = names.filter((n) => TWO_SIZES.includes(n));
      const jobs = [save(path, names, { width: 1920, height: 1100 }, "")];
      if (wide.length) jobs.push(save(path, wide, { width: 390, height: 844 }, "-small"));
      return jobs;
    }),
  );
} finally {
  await browser.close();
  server.kill();
}
