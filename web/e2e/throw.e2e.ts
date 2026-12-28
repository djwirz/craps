import { expect, type Page, test } from "@playwright/test";
import { bankroll, fits, news, roll, spot } from "./table";

const dice = (page: Page) => page.getByRole("button", { name: "Throw the dice" });
const WAITING = "Tap Roll, or flick the dice up.";

test("a tap holds the table back until the dice land", async ({ page }) => {
  await page.goto("./");
  await spot(page, "Field").click();
  await roll(page).click();
  await expect(news(page)).toHaveText("The dice are in the air.");
  // The result must not show early.
  await expect(bankroll(page)).toHaveText("995");
  await expect(page.locator(".felt [data-mark]")).toHaveCount(0);

  await expect(news(page)).toContainText("Rolled");
  // The field is decided on every roll.
  await expect(page.locator(".felt [data-mark]")).toHaveCount(1);
  await expect(news(page)).toContainText(/You (won|lost)/);
});

test("a flick up throws once; a drag down does not", async ({ page }) => {
  await page.goto("./");
  const box = await dice(page).boundingBox();
  if (!box) throw new Error("the dice are not shown");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const drag = async (dy: number) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + dy, { steps: 4 });
    await page.mouse.up();
  };

  await drag(20);
  await expect(news(page)).toHaveText(WAITING);
  await drag(-80);
  await expect(news(page)).toContainText("Rolled");
});

test("tapping the dice and the keyboard both throw", async ({ page }) => {
  await page.goto("./");
  await dice(page).click();
  await expect(news(page)).toContainText("Rolled");
  await dice(page).press("Enter");
  await expect(news(page)).toHaveText("The dice are in the air.");
});

test("reduced motion shows the result at once, with nothing moving", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await spot(page, "Field").click();
  // Read in the same task as the click: with no wait, there is nothing to wait for.
  await roll(page).click();
  expect(await news(page).textContent()).toContain("Rolled");
  const moving = await page.evaluate(() => document.getAnimations().length);
  expect(moving).toBe(0);
  for (const chip of await page.locator("[data-leaving]").all()) {
    await expect(chip).toHaveCSS("opacity", "0");
  }
});

// The long lines must not push anything off a small phone.
for (const [width, height] of [
  [390, 844],
  [375, 553],
] as const) {
  test(`twenty rolls fit ${width}x${height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await page.goto("./");
    for (let n = 1; n <= 20; n++) {
      await spot(page, "Field").click();
      await roll(page).click();
      await fits(page);
    }
  });
}
