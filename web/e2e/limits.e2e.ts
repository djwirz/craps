// A short bankroll at the table, and a bet cut to the table maximum in an opened run.
import { expect, test } from "@playwright/test";
import the111 from "../../strategies/the-111.json" with { type: "json" };
import { pack } from "../src/share/codec";
import { bankroll, choose, fits, level, open, roll, runUntil, strip } from "./table";

for (const [width, height] of [
  [390, 844],
  [375, 553],
] as const) {
  test(`a short bankroll pauses the run and says why at ${width}x${height}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height });
    await page.clock.install();
    // A seed on which The 111 runs short well before 200 rolls.
    await open(page, 11);
    await choose(page, "the-111");
    await level(page, "Full auto");
    await runUntil(page, /Short:/);
    await expect(strip(page)).toContainText(/Place \d+ does not fit. It needs \d+, you have \d+/);
    await expect(roll(page)).toHaveAttribute("disabled", "");
    const before = await bankroll(page).textContent();
    await page.clock.runFor(10_000);
    await expect(bankroll(page)).toHaveText(before ?? "");
    await fits(page);
    await strip(page).getByRole("button", { name: "End" }).click();
    await expect(strip(page)).toContainText("Run ended.");
    await expect(roll(page)).toHaveText("New run");
  });
}

// The table maximum is out of reach at the default settings, so this run has a minimum of 60.
test("a bet cut to the table maximum says so on the run's results", async ({ page }) => {
  const run = {
    format: 2,
    rules_version: 1,
    core: "0.3.0",
    settings: {
      min_bet: 60,
      max_bet: 500,
      starting_bankroll: 5000,
      odds: { four_ten: 3, five_nine: 4, six_eight: 5 },
      lay_multiple: 6,
      field_pays: "las_vegas",
      barred: 12,
      place_on_come_out: false,
      come_odds_on_come_out: false,
      dont_come_odds_on_come_out: true,
    },
    strategy: the111,
    seed: "capped",
    dice: "643344",
    overrides: [2, 3].map((n) => ({ roll: n, actions: [{ action: "strategy" }] })),
  };
  await page.goto(`./#${await pack(JSON.stringify(run))}`);
  const opened = page.getByRole("region", { name: "Opened run" });
  await expect(opened).toContainText("Lowered to the table maximum");
  await expect(opened).toContainText("Place 6: the strategy asked for 576, 498 was bet");
});
