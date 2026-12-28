import { expect, type Page, test } from "@playwright/test";
import { fits, open } from "./table";

const sheet = (page: Page) => page.getByRole("dialog", { name: "Many runs" });

async function setUp(page: Page, options: { runs: string; compare?: string }) {
  await page.getByRole("button", { name: "Runs", exact: true }).click();
  await page.getByRole("button", { name: "Many runs and comparing" }).click();
  await expect(sheet(page)).toBeVisible();
  await page.getByLabel("Strategy", { exact: true }).selectOption("arnold");
  if (options.compare) await page.getByLabel("Compare with").selectOption(options.compare);
  await page.getByLabel("How many runs").selectOption(options.runs);
  await page.getByRole("button", { name: "Run them" }).click();
}

/** Nothing inside the sheet may need a sideways scroll. */
async function noSideways(page: Page) {
  const over = await page
    .locator(".many")
    .evaluate(
      (el) => el.scrollWidth - el.clientWidth + (document.documentElement.scrollWidth - innerWidth),
    );
  expect(over).toBeLessThanOrEqual(0);
}

for (const [width, height] of [
  [390, 844],
  [375, 667],
  [390, 664],
  [375, 553],
] as const) {
  test(`runs, compares and opens a run at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    await setUp(page, { runs: "100", compare: "iron-cross" });

    await expect(page.getByRole("region", { name: "Run by run" })).toBeVisible();
    await expect(page.locator(".many-statement")).toBeInViewport({ ratio: 1 });
    await noSideways(page);

    await page.getByRole("button", { name: "Run 2", exact: true }).click();
    const first = page.getByRole("button", { name: /^Run 2: ended/ }).first();
    const ended = (await first.textContent())?.split("ended ")[1];
    await first.click();
    // The page played that seed itself, and ends where the batch said.
    const end = page.locator(".opened-run .points div", { hasText: "End" }).locator("dd");
    await expect(end).toHaveText(ended ?? "no end");
    await expect(
      page.locator(".opened-run").getByRole("button", { name: "Copy link" }),
    ).toBeVisible();
    await noSideways(page);

    await page.getByRole("button", { name: "Back to the runs" }).click();
    await expect(page.getByRole("region", { name: "How the runs ended" })).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();
    await expect(sheet(page)).toBeHidden();
    await fits(page);
  });
}

test("shows progress off the main thread, and can be cancelled", async ({ page }) => {
  await open(page);
  await setUp(page, { runs: "10000" });
  const status = page.locator(".progress").getByRole("status");
  await expect(status).toHaveText(/^[1-9][\d,]* of 10,000 runs$/);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator("progress")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Run them" })).toBeVisible();
  // A cancelled batch never reports.
  await page.waitForTimeout(1500);
  await expect(page.locator(".many-results")).toHaveCount(0);
  await expect.poll(() => page.workers().length).toBe(0);
});
