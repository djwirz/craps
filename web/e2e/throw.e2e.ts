import { expect, type Page, test } from "@playwright/test";

const news = (page: Page) => page.locator(".news");
const dice = (page: Page) => page.getByRole("button", { name: "Throw the dice" });
const roll = (page: Page) => page.locator(".throw pb-button[variant=primary]");

test("a tap holds the table back until the dice land", async ({ page }) => {
  await page.goto("./");
  await roll(page).click();
  await expect(news(page)).toHaveText("The dice are in the air.");
  // The result must not show early.
  await expect(page.locator(".bankroll strong")).toHaveText("812");
  await expect(page.locator(".felt [data-mark]")).toHaveCount(0);

  await expect(news(page)).toHaveText("Rolled 8. You won 35, lost 5.");
  await expect(page.locator(".bankroll strong")).toHaveText("877");
  await expect(page.locator(".felt [data-mark]")).toHaveCount(5);
  await expect(page.locator('[data-bet="field"]')).toHaveCount(0);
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
  await expect(news(page)).toHaveText("Tap Roll, or flick the dice up.");
  await drag(-80);
  await expect(news(page)).toHaveText("Rolled 8. You won 35, lost 5.");
});

test("tapping the dice and the keyboard both throw", async ({ page }) => {
  await page.goto("./");
  await dice(page).click();
  await expect(news(page)).toContainText("Rolled 8.");
  await dice(page).press("Enter");
  await expect(news(page)).toContainText("point made");
});

test("reduced motion shows the result at once, with nothing moving", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  // Read in the same task as the click: with no wait, there is nothing to wait for.
  await roll(page).click();
  expect(await news(page).textContent()).toBe("Rolled 8. You won 35, lost 5.");
  const moving = await page.evaluate(() => document.getAnimations().length);
  expect(moving).toBe(0);
  for (const chip of await page.locator("[data-leaving]").all()) {
    await expect(chip).toHaveCSS("opacity", "0");
  }
});

// The long lines and the tag must not push anything off a small phone.
for (const [width, height] of [
  [390, 844],
  [375, 553],
] as const) {
  test(`the whole script fits ${width}x${height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await page.goto("./");
    for (let n = 1; n <= 5; n++) {
      await roll(page).click();
      const line = await news(page).boundingBox();
      expect(line?.height, `roll ${n}`).toBeLessThan(24);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      );
      expect(overflow).toBe(0);
      if (n === 3) await expect(page.locator(".table-max")).toContainText("asked 600");
    }
    await expect(roll(page)).toHaveText("Start again");
    await roll(page).click();
    await expect(news(page)).toHaveText("Tap Roll, or flick the dice up.");
    await expect(page.locator(".bankroll strong")).toHaveText("812");
  });
}
