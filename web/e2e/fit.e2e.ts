import { expect, test } from "@playwright/test";
import { choose } from "./table";

// The last two are what is left of the first two with a browser's bars showing.
for (const [width, height] of [
  [390, 844],
  [375, 667],
  [390, 664],
  [375, 553],
] as const) {
  test(`fits ${width}x${height} without scrolling`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("./");
    await expect(page.locator("pb-choice")).toHaveCount(4);

    const overflow = await page.evaluate(() => ({
      x: document.documentElement.scrollWidth - window.innerWidth,
      y: document.documentElement.scrollHeight - window.innerHeight,
    }));
    expect(overflow).toEqual({ x: 0, y: 0 });

    // Every part is on screen, and in order without covering the one before it.
    let below = 0;
    for (const part of [
      "pb-choice-group",
      ".felt",
      ".news",
      ".strip",
      ".rail",
      ".throw",
      ".statement",
    ]) {
      const box = await page.locator(part).boundingBox();
      if (!box) throw new Error(`${part} is not shown`);
      expect(box.y, part).toBeGreaterThanOrEqual(below);
      expect(box.y + box.height, part).toBeLessThanOrEqual(height);
      below = box.y + box.height;
    }
    // The switch is one row, and it moves: full auto, once there is a strategy to run it.
    await choose(page, "three-point-molly");
    const levels = await page.locator("pb-choice-group").boundingBox();
    expect(levels?.height).toBeLessThan(60);
    const fullAuto = page.locator("pb-choice", { hasText: "Full auto" });
    await fullAuto.click();
    await expect(fullAuto).toHaveAttribute("checked", "");

    const felt = await page.locator(".felt").boundingBox();
    expect(felt?.height).toBeGreaterThan(height * 0.4);
  });
}
