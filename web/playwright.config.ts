// The fit on a phone is the main design risk (spec §6), so it is checked in a real browser.
import { defineConfig, devices } from "@playwright/test";

const URL = "http://127.0.0.1:4173/craps/";

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts",
  reporter: "list",
  use: { ...devices["Pixel 7"], baseURL: URL },
  webServer: {
    command: "npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
    url: URL,
    reuseExistingServer: false,
  },
});
