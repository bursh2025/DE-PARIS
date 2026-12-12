import { defineConfig } from "@playwright/test";
import { readFileSync } from "node:fs";
const html = readFileSync("out/index.html", "utf8");
const prefix = html.match(/src="([^"]*?)\/_next\//)?.[1] || "";
const port = process.env.QA_PORT || "4178";
export default defineConfig({
  testDir: "./tests/browser",
  timeout: 30000,
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:" + port + prefix + "/",
    viewport: { width: 1440, height: 940 },
    locale: "ru-RU",
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node scripts/preview.mjs",
    url: "http://127.0.0.1:" + port + prefix + "/",
    env: { PORT: port, TELEGRAM_DISABLED: "1" },
    reuseExistingServer: !process.env.CI,
  },
  reporter: "list",
});
