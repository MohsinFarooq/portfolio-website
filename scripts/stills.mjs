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
/** These reach across the whole page, so each is taken on the widest page it is shown on. The numbers are their `smallStill`. */
const WIDE = { mountains: 659, trail: 449 };

mkdirSync(OUT, { recursive: true });
const server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], { stdio: "ignore" });
const browser = await chromium.launch(process.platform === "darwin" ? { args: ["--use-angle=metal", "--enable-gpu"] } : {});

async function save(path, names, viewport, suffix, deviceScaleFactor = 2) {
  const page = await browser.newPage({ viewport, deviceScaleFactor, reducedMotion: "reduce" });
  await page.goto(`http://localhost:${PORT}${path}`);
  for (const name of names) {
    const box = page.locator(`[data-scene="${name}"]`);
    // Pictures fit any space when their still is square.
    if (SQUARE.includes(name)) await box.evaluate((el) => (el.style.cssText = "width:380px;height:380px"));
    await box.scrollIntoViewIfNeeded();
    await box.and(page.locator("[data-live=true]")).waitFor({ timeout: 20_000 });
    await page.waitForTimeout(1200);
    const data = await box.evaluate((el, name) => {
      const canvas = el.querySelector("canvas");
      const img = el.querySelector("img");
      if (name !== "badge" && name !== "deck") return canvas.toDataURL("image/webp", 0.82);
      // Only the part that the still covers, so it lines up with the 3D at every size.
      const c = canvas.getBoundingClientRect();
      const i = img.getBoundingClientRect();
      let [x, y, w, h] = [i.left - c.left, i.top - c.top, i.width, i.width * 1.6];
      if (name === "deck") {
        // The deck fits a 5.7 by 6.9 space in its column; see `resize` in deck.ts.
        const unit = Math.min(i.width / 5.7, i.height / 6.9);
        [w, h] = [5.7 * unit, 6.9 * unit];
        x += (i.width - w) / 2;
        y += (i.height - h) / 2;
      }
      const scale = canvas.width / canvas.clientWidth;
      const part = document.createElement("canvas");
      part.width = Math.round(w * scale);
      part.height = Math.round(h * scale);
      part.getContext("2d").drawImage(canvas, x * scale, y * scale, part.width, part.height, 0, 0, part.width, part.height);
      return part.toDataURL("image/webp", 0.82);
    }, name);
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
      const across = names.filter((n) => WIDE[n]);
      const rest = names.filter((n) => !WIDE[n]);
      const jobs = [];
      if (rest.length) jobs.push(save(path, rest, { width: 1920, height: 1100 }, ""));
      if (across.length) jobs.push(save(path, across, { width: 2560, height: 1100 }, "", 1.5));
      for (const name of wide) jobs.push(save(path, [name], { width: WIDE[name] ?? 390, height: 844 }, "-small"));
      return jobs;
    }),
  );
} finally {
  await browser.close();
  server.kill();
}
