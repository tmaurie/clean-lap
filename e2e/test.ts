import { test as base } from "@playwright/test";

import scenarios from "./fixtures/scenarios.json";

const now =
  process.env.CLEAN_LAP_FIXTURE_SCENARIO === "offseason"
    ? scenarios.offseason
    : scenarios.season;

export const fixtureYear = new Date(now).getUTCFullYear();
export { expect } from "@playwright/test";

export const test = base.extend({
  page: async ({ page }, run) => {
    await page.clock.install({ time: new Date(now) });
    await run(page);
  },
});
