import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

const expected = {
  "/": "Kind words from people I’ve worked with",
  "/project": "WebQR Generator",
  "/stack": "Spring Boot",
  "/experience": "Cluster University Srinagar",
  "/contact": "mohsinfarooq.ca@gmail.com",
};

for (const [path, text] of Object.entries(expected))
  test(`${path} is readable with JavaScript off`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("main").getByText(text).first()).toBeVisible();
  });
