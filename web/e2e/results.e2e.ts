import { expect, test } from "@playwright/test";
import { roll } from "./table";

for (const [width, height] of [
  [390, 844],
  [375, 667],
  [390, 664],
  [375, 553],
] as const) {
  test(`results open over the table at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("./");
    for (let i = 0; i < 3; i++) {
      await roll(page).click();
      await expect(page.locator(".news")).toContainText("Rolled");
    }
    const open = page.getByRole("button", { name: "Results" });
    await open.click();

    const sheet = page.getByRole("dialog", { name: "Results" });
    await expect(sheet).toBeVisible();
    // The statement is in the footer, so it is on screen without scrolling.
    await expect(page.locator(".results-statement")).toBeInViewport({ ratio: 1 });
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(sideways).toBe(0);

    const chart = page.locator(".bankroll-chart svg");
    const box = await chart.boundingBox();
    if (!box) throw new Error("the chart is not shown");
    await chart.hover({ position: { x: box.width / 2, y: box.height / 2 } });
    await expect(page.locator(".bankroll-chart figcaption")).toHaveText(/^Roll \d+: [\d,]+ chips$/);

    await page.getByRole("button", { name: "Close" }).click();
    await expect(sheet).toBeHidden();
    await open.click();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
  });
}
