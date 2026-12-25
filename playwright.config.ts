import { defineConfig, devices } from "@playwright/test";

const port = 4517;
// Software rendering is too slow for the 3D checks, so use the graphics card on a Mac.
const launchOptions = process.platform === "darwin" ? { args: ["--use-angle=metal", "--enable-gpu"] } : {};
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
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, launchOptions }, testIgnore: /phone\.spec\.ts/ },
    { name: "small", use: { ...devices["Desktop Chrome"], viewport: { width: 320, height: 640 }, hasTouch: true, launchOptions }, testMatch: everyDevice },
    { name: "android", use: { ...devices["Pixel 7"], launchOptions }, testMatch: everyDevice },
    { name: "iphone", use: { ...devices["iPhone 14"] }, testMatch: everyDevice },
  ],
});
