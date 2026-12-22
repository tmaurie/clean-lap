import { defineConfig, devices } from "@playwright/test";
import { resolve } from "node:path";

const PORT = process.env.PORT ?? "3000";
const BASE_URL = `http://127.0.0.1:${PORT}`;
const scenario = process.env.CLEAN_LAP_FIXTURE_SCENARIO ?? "season";
const upstream = resolve(__dirname, "e2e/fixtures/f1api.mjs");

export default defineConfig({
  testDir: "./e2e",
  ...(scenario === "offseason"
    ? { testMatch: "**/offseason.spec.ts" }
    : { testIgnore: "**/offseason.spec.ts" }),
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [["github"], ["list"], ["html", { open: "never" }]]
    : [["list"]],
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // Le même jeu de réponses alimente le pré-rendu et le serveur Next.
    command: `npm run build && npm run start -- --hostname 127.0.0.1 --port ${PORT}`,
    url: BASE_URL,
    env: {
      CLEAN_LAP_FIXTURE_SCENARIO: scenario,
      NODE_OPTIONS: [process.env.NODE_OPTIONS, `--import="${upstream}"`]
        .filter(Boolean)
        .join(" "),
    },
    timeout: 300_000,
    stdout: "pipe",
    stderr: "pipe",
  },
});
