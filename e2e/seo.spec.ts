import { expect, test } from "@playwright/test";
import { pages } from "./pages";

const site = "https://mohsinfarooq.vercel.app";

for (const { path } of pages)
  test(`${path} is ready for search and sharing`, async ({ page, request }) => {
    await page.goto(path);
    const url = site + (path === "/" ? "" : path);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", url);
    await expect(page.locator("meta[property='og:url']")).toHaveAttribute("content", url);
    await expect(page.locator("meta[name='twitter:card']")).toHaveAttribute("content", "summary_large_image");
    await expect(page.locator("meta[name=robots][content*=noindex]")).toHaveCount(0);

    const levels = await page.locator("h1, h2, h3, h4").evaluateAll((all) => all.map((h) => Number(h.tagName[1])));
    levels.forEach((level, i) => expect(level - (levels[i - 1] ?? 0), `heading ${i + 1}`).toBeLessThanOrEqual(1));

    const image = (await page.locator("meta[property='og:image']").getAttribute("content"))!;
    const { pathname, search } = new URL(image);
    const reply = await request.get(pathname + search);
    expect(reply.status()).toBe(200);
    expect(reply.headers()["content-type"]).toBe("image/png");
  });

test("the sitemap lists the five pages and robots.txt points to it", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const found = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  expect(found).toEqual(pages.map((p) => site + (p.path === "/" ? "" : p.path)));
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toContain(`Sitemap: ${site}/sitemap.xml`);
});

test("Home describes Mohsin to search engines", async ({ page }) => {
  await page.goto("/");
  const data = JSON.parse((await page.locator("script[type='application/ld+json']").textContent())!);
  expect(data).toMatchObject({ "@type": "Person", name: "Mohsin Farooq", jobTitle: "Software Developer" });
});
