// Links, files and saves in a real browser. The tokens are made by the page's own code.
import { expect, type Page, test } from "@playwright/test";
import { open, roll, spot } from "./table";

// The sheet's contents are slotted in, so they are found through its element, not the dialog.
const runsSheet = (page: Page) => page.locator("pb-sheet").filter({ has: page.locator(".runs") });

const openSheet = async (page: Page) => {
  await page.getByRole("button", { name: "Runs", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Runs" })).toBeVisible();
  return runsSheet(page);
};

/** Plays a few rolls with a bet up, so there is a run to pass on. */
const playedLink = async (page: Page) => {
  await spot(page, "Pass line").click();
  for (let i = 0; i < 3; i++) await roll(page).click();
  const sheet = await openSheet(page);
  const mine = sheet.getByRole("region", { name: "This run" });
  return mine.getByLabel("Link to this run").inputValue();
};

for (const [width, height] of [
  [390, 844],
  [375, 667],
  [375, 553],
] as const) {
  test(`a link opens, saves and stays saved at ${width}x${height}`, async ({ page, context }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const link = await playedLink(page);
    expect(link).toContain("/craps/#run1.");

    const other = await context.newPage();
    await other.setViewportSize({ width, height });
    await other.goto(link);
    await expect(other.getByRole("dialog", { name: "Runs" })).toBeVisible();
    const sheet = runsSheet(other);
    const opened = sheet.getByRole("region", { name: "Opened run" });
    await expect(opened.getByText("Played by hand")).toBeVisible();
    await expect(opened.locator(".results")).toContainText("Total money bet");
    await expect(sheet.locator(".runs-statement")).toBeInViewport({ ratio: 1 });
    expect(other.url()).not.toContain("#");

    await opened.getByRole("button", { name: "Save" }).click();
    await expect(opened.getByRole("status")).toHaveText("Saved on this device.");
    await other.reload();
    const again = await openSheet(other);
    const list = again.getByRole("region", { name: "Saved on this device" });
    await expect(list.getByText("Played by hand, 3 rolls")).toBeVisible();
    await list.scrollIntoViewIfNeeded();
    const sideways = await other.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(sideways).toBe(0);
    await list.getByRole("button", { name: "Delete" }).click();
    await expect(list.getByText("Nothing saved yet.")).toBeVisible();
  });
}

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test("a damaged link is refused with a reason", async ({ page }) => {
    await open(page);
    const link = await playedLink(page);
    await page.goto("about:blank");
    await page.goto(link.slice(0, -8));
    const opened = page.getByRole("region", { name: "Opened run" });
    await expect(opened.getByRole("alert")).toContainText("This run was not opened.");
    await expect(opened.getByRole("alert")).toContainText("damaged");
    await expect(opened.getByRole("button")).toHaveCount(0);
  });

  test("a downloaded file opens again, and a wrong file does not", async ({ page }) => {
    await open(page);
    await playedLink(page);
    const sheet = runsSheet(page);
    const downloading = page.waitForEvent("download");
    await sheet
      .getByRole("region", { name: "This run" })
      .getByRole("button", { name: "Download file" })
      .click();
    const file = await (await downloading).path();

    const input = sheet.getByLabel("Open a run file");
    const opened = sheet.getByRole("region", { name: "Opened run" });
    await input.setInputFiles(file);
    await expect(opened.getByText("Played by hand")).toBeVisible();

    // Any file that is not a run.
    await input.setInputFiles("index.html");
    await expect(opened.getByRole("alert")).toContainText("It is not a craps run.");
  });

  test("the result picture is a PNG", async ({ page }) => {
    await open(page);
    await playedLink(page);
    const downloading = page.waitForEvent("download");
    await runsSheet(page).getByRole("button", { name: "Result picture" }).click();
    const download = await downloading;
    expect(download.suggestedFilename()).toBe("craps-results.png");
  });
});
