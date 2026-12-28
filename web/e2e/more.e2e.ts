// The More bets sheet: reachable and tappable on the phones the felt is checked on.
import { expect, type Page, test } from "@playwright/test";
import { bankroll, fits, news, open, roll, spot } from "./table";

const sheet = (page: Page) => page.locator("pb-sheet").filter({ has: page.locator(".more-bets") });
const bet = (page: Page, key: string) => page.locator(`[data-more="${key}"]`);

for (const [width, height] of [
  [390, 844],
  [375, 667],
  [390, 664],
  [375, 553],
] as const) {
  test(`the sheet's bets can be tapped at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    await fits(page);
    const opener = await spot(page, "More bets").boundingBox();
    expect(Math.min(opener?.width ?? 0, opener?.height ?? 0)).toBeGreaterThanOrEqual(32);

    await spot(page, "More bets").click();
    const buttons = page.locator(".more-bets button");
    await expect(buttons).toHaveCount(22);
    for (const button of await buttons.all()) {
      const box = await button.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width);
    }
    // The chips and the bankroll stay in view however far the bets are scrolled.
    await bet(page, "twelve").scrollIntoViewIfNeeded();
    await expect(sheet(page).getByRole("button", { name: "25 chip" })).toBeInViewport();
    await bet(page, "twelve").click();
    await expect(bet(page, "twelve")).toContainText("5 bet");
  });
}

test("buying shows the commission, and the felt shows what is in the sheet", async ({ page }) => {
  await open(page);
  await spot(page, "More bets").click();
  await sheet(page).getByRole("button", { name: "25 chip" }).click();
  await bet(page, "buy-4").click();
  await expect(sheet(page).locator(".more-said")).toHaveText(
    "Commission 1 paid to the house on Buy 4.",
  );
  await expect(sheet(page).locator(".bankroll strong")).toHaveText("974");
  await bet(page, "hardway-8").click();
  await sheet(page).getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  // The dialog hides before the app takes its contents, a second bankroll, out of the page.
  await expect(page.locator(".more-bets")).toHaveCount(0);

  await expect(page.locator('[data-bet="more"]')).toHaveText("50");
  await expect(bankroll(page)).toHaveText("949");
  await roll(page).click();
  await expect(news(page)).toContainText("Rolled");
});
