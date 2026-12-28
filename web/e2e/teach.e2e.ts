import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 375, height: 667 } });

test("How to play opens, scrolls to the end and closes", async ({ page }) => {
  await page.goto("./");
  await page.locator("pb-button", { hasText: "How to play" }).click();
  const sheet = page.locator("pb-sheet").first();
  await expect(page.getByRole("dialog", { name: "How to play" })).toBeVisible();

  const last = sheet.getByText("are not at this table yet");
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
  // Nothing in the sheet is wider than the phone.
  const wide = await page
    .locator(".teach")
    .first()
    .evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(wide).toBe(0);

  await sheet.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("a strategy can be read and chosen", async ({ page }) => {
  await page.goto("./");
  await page.locator("pb-button", { hasText: "Strategies" }).click();
  // By its content: other sheets come and go on the page.
  const sheet = page.locator("pb-sheet").filter({ has: page.locator("details[data-strategy]") });
  const the111 = sheet.locator('details[data-strategy="the-111"]');
  // The risk is visible before the row is opened.
  await expect(the111.getByText("High risk", { exact: true })).toBeVisible();

  await the111.locator("summary").click();
  await expect(the111.getByText("could not cover a bet")).toBeVisible();
  await the111.locator("pb-button").click();

  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator("pb-button", { hasText: "Strategy: The 111" })).toBeVisible();
});
