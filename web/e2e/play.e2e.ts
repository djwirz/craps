// A hand by hand, each level, a long run, and its share link.
import { expect, type Page, test } from "@playwright/test";
import { bankroll, choose, fits, level, news, open, roll, runUntil, spot, strip } from "./table";

test.use({ viewport: { width: 375, height: 667 } });

const results = async (page: Page) => {
  await page.locator(".results-open").click();
  const sheet = page.locator("pb-sheet").filter({ has: page.locator(".results-statement") });
  const text = await sheet.locator(".results").textContent();
  await sheet.getByRole("button", { name: "Close" }).click();
  return text;
};

/** The link to the run on screen. */
const link = async (page: Page) => {
  await page.getByRole("button", { name: "Runs", exact: true }).click();
  const mine = page.getByRole("region", { name: "This run" });
  const value = await mine.getByLabel("Link to this run").inputValue();
  await page.keyboard.press("Escape");
  return value;
};

const chips = (page: Page) => page.locator(".felt [data-bet]");

test("a hand is played by hand", async ({ page }) => {
  await open(page);
  await spot(page, "Come").click();
  await expect(news(page)).toContainText("wait until there is a point");

  await spot(page, "Pass line").click();
  await page.getByRole("button", { name: "25 chip", exact: true }).click();
  await spot(page, "Field").click();
  await expect(bankroll(page)).toHaveText("970");
  await page.getByRole("button", { name: "Take down" }).click();
  await spot(page, "Field").click();
  await expect(bankroll(page)).toHaveText("995");
  await page.getByRole("button", { name: "5 chip", exact: true }).click();

  for (let i = 0; i < 30; i++) {
    if ((await chips(page).count()) === 0) await spot(page, "Pass line").click();
    await roll(page).click();
    await expect(news(page)).toContainText("Rolled");
    if ((await news(page).textContent())?.includes("seven out")) break;
  }
  await fits(page);
  expect(await results(page)).toContain("Total money bet");
});

test("a coach suggests, and one tap takes the suggestion", async ({ page }) => {
  await open(page);
  await level(page, "Coach");
  // With no strategy yet, the list opens.
  await expect(page.getByRole("dialog", { name: "Strategies" })).toBeVisible();
  const row = page.locator('details[data-strategy="the-111"]');
  await row.locator("summary").click();
  await row.locator("pb-button").click();
  await level(page, "Play");
  await choose(page, "three-point-molly");
  await level(page, "Coach");

  await expect(strip(page)).toContainText("Coach: Pass 5");
  await expect(page.locator(".felt [data-ghost]")).toHaveCount(1);
  await expect(chips(page)).toHaveCount(0);
  await strip(page).getByRole("button", { name: "Why" }).click();
  await expect(page.locator(".why")).toContainText("Pass: 5");
  await page.keyboard.press("Escape");
  await strip(page).getByRole("button", { name: "Bet it" }).click();
  await expect(chips(page)).toHaveCount(1);
  await expect(strip(page)).toContainText("nothing to change");
  await fits(page);
});

test("auto bet places the bets, and a tap on a spot takes over", async ({ page }) => {
  await open(page);
  await choose(page, "iron-cross");
  await level(page, "Auto bet");
  for (let i = 0; i < 6; i++) await roll(page).click();
  await expect(chips(page).first()).toBeVisible();
  await spot(page, "Field").click();
  await expect(page.locator("pb-choice", { hasText: "Play" })).toHaveAttribute("checked", "");
});

for (const id of ["arnold", "three-point-molly", "iron-cross", "the-111", "five-count"]) {
  test(`${id} runs full auto for 200 rolls, and its link replays it`, async ({ page, context }) => {
    test.setTimeout(120_000);
    await page.clock.install();
    await open(page, 7);
    await choose(page, id);
    await level(page, "Full auto");
    // The 111 can run short on the way; a refill lets it carry on.
    for (;;) {
      await runUntil(page, /200 rolls done|Short:/);
      if (!(await strip(page).textContent())?.includes("Short:")) break;
      await strip(page).getByRole("button", { name: "Add chips" }).click();
    }
    await fits(page);
    const shown = await results(page);

    const other = await context.newPage();
    await other.goto(await link(page));
    const opened = other.getByRole("region", { name: "Opened run" });
    await expect(opened).toContainText("200 rolls");
    expect(await opened.locator(".results").textContent()).toBe(shown);
  });
}

test("full auto pauses and goes on", async ({ page }) => {
  await page.clock.install();
  await open(page);
  await choose(page, "arnold");
  await level(page, "Full auto");
  await runUntil(page, /Roll 3 of 200/);
  await roll(page).click();
  await expect(strip(page)).toContainText("Paused");
  const at = await strip(page).textContent();
  await page.clock.runFor(10_000);
  expect(await strip(page).textContent()).toBe(at);
  await roll(page).click();
  await runUntil(page, /Roll 5 of 200/);
  // Nothing moves under a sheet that is being read.
  await page.locator(".results-open").click();
  const held = await strip(page).textContent();
  await page.clock.runFor(10_000);
  expect(await strip(page).textContent()).toBe(held);
});
