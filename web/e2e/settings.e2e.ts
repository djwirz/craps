// The settings sheet: speed, the stop rules and the table rules where casinos differ.
import { expect, type Page, test } from "@playwright/test";
import { bankroll, choose, fits, level, open, runUntil, strip } from "./table";

test.use({ viewport: { width: 375, height: 667 } });

// By its content: the dialog is inside the sheet's shadow root, and the fields are slotted into it.
const sheet = (page: Page) =>
  page.locator("pb-sheet").filter({ has: page.locator(".teach.settings") });
const gear = (page: Page) => page.getByRole("button", { name: "Settings" });

async function settings(page: Page, change: () => Promise<unknown>) {
  await gear(page).click();
  await change();
  await sheet(page).getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
}

test("the gear sits in the top row on the narrowest phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 553 });
  await open(page);
  // The longest strategy name is the tight case.
  await choose(page, "three-point-molly");
  const help = await page.locator(".teach-bar > pb-button").first().boundingBox();
  const box = await gear(page).boundingBox();
  if (!help || !box) throw new Error("the top row is not shown");
  expect(box.y).toBe(help.y);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  expect(box.width).toBeGreaterThanOrEqual(44);
  await fits(page);
});

test("full auto stops after the rolls asked for, and goes on", async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.install();
  await open(page);
  await choose(page, "three-point-molly");
  await settings(page, async () => {
    await sheet(page).getByLabel("Stop after").selectOption("50");
    await sheet(page).getByLabel("Speed").selectOption("fast");
  });
  await level(page, "Full auto");
  await runUntil(page, /50 rolls done/);
  await page.clock.runFor(5_000);
  await expect(strip(page)).toContainText("Roll 50 of 50.");
  await strip(page).getByRole("button", { name: "Keep going" }).click();
  await runUntil(page, /Roll 100 of 100\. 100 rolls done/);

  // Kept on the device.
  await page.reload();
  await gear(page).click();
  await expect(sheet(page).getByLabel("Stop after")).toHaveValue("50");
  await expect(sheet(page).getByLabel("Speed")).toHaveValue("fast");
});

test("full auto stops when the chips cross a line", async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.install();
  await open(page);
  await choose(page, "three-point-molly");
  await settings(page, async () => {
    await sheet(page).getByLabel("Stop when my chips reach").fill("1001");
    await sheet(page).getByLabel("Stop when my chips fall to").fill("999");
  });
  await level(page, "Full auto");
  await runUntil(page, /Stopped: your chips (reached 1001|fell to 999)\./);
  const before = await bankroll(page).textContent();
  await page.clock.runFor(5_000);
  await expect(bankroll(page)).toHaveText(before ?? "");
  await fits(page);
  await strip(page).getByRole("button", { name: "Keep going" }).click();
  await expect(strip(page)).not.toContainText("Stopped");
});

test("the table rules can be changed, and How to play says which are in use", async ({ page }) => {
  await open(page);
  await settings(page, async () => {
    await sheet(page).getByLabel("Field 2 and 12").selectOption("pennsylvania");
    await sheet(page).getByLabel("Don't bets push on").selectOption("2");
  });
  await page.locator("pb-button", { hasText: "How to play" }).click();
  const help = page.locator("pb-sheet").filter({ hasText: "Using this page" });
  await expect(help).toContainText("This table: Pennsylvania.");
  await expect(help).toContainText("This table pushes on 2.");
});

test("a run keeps its rules until a new one is asked for", async ({ page }) => {
  await open(page);
  await page.locator(".throw pb-button[variant=primary]").click();
  await gear(page).click();
  await sheet(page).getByLabel("Field 2 and 12").selectOption("pennsylvania");
  await sheet(page).getByRole("button", { name: "Start a new run with these rules" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await gear(page).click();
  await expect(sheet(page).getByText("keeps the rules it began with")).toHaveCount(0);
});
