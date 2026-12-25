import { defineConfig, devices } from "@playwright/test";

const port = 4517;
const everyDevice = /(routes|phone)\.spec\.ts/;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 4,
  reporter: "line",
  use: { baseURL: `http://localhost:${port}` },
  webServer: {
    command: `npm run build && npx next start -p ${port}`,
    port,
    timeout: 180_000,
    // Set E2E_REUSE=1 to test a server you already started.
    reuseExistingServer: !!process.env.E2E_REUSE,
    env: { NEXT_PUBLIC_SCENE_DEBUG: "1" },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } }, testIgnore: /phone\.spec\.ts/ },
    { name: "small", use: { ...devices["Desktop Chrome"], viewport: { width: 320, height: 640 }, hasTouch: true }, testMatch: everyDevice },
    { name: "android", use: { ...devices["Pixel 7"] }, testMatch: everyDevice },
    { name: "iphone", use: { ...devices["iPhone 14"] }, testMatch: everyDevice },
  ],
});
