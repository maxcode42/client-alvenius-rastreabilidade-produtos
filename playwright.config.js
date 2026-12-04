const { defineConfig, devices } = require("playwright/test");

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000";

module.exports = defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["./tests/e2e/helpers/tree-reporter.js"]],
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium-fake-camera",
      testIgnore: /qr-code-camera-error\.spec\.js/,
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: {
          args: [
            "--use-fake-ui-for-media-stream",
            "--use-fake-device-for-media-stream",
          ],
        },
      },
    },
    {
      name: "chromium-camera-permission-denied",
      testMatch: /qr-code-camera-error\.spec\.js/,
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
});
