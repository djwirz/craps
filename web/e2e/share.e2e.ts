// Links, files and saves in a real browser. The tokens are made by the page's own code.
import { expect, type Page, test } from "@playwright/test";

// The sheet's contents are slotted in, so they are found through its element, not the dialog.
const runsSheet = (page: Page) => page.locator("pb-sheet").filter({ has: page.locator(".runs") });

const openSheet = async (page: Page) => {
  await page.getByRole("button", { name: "Runs", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Runs" })).toBeVisible();
  return runsSheet(page);
};

const sampleLink = async (page: Page) => {
  const sheet = await openSheet(page);
  const sample = sheet.getByRole("region", { name: "Sample run" });
  return sample.getByLabel("Link to this run").inputValue();
};

for (const [width, height] of [
  [390, 844],
  [375, 667],
  [375, 553],
] as const) {
  test(`a link opens, saves and stays saved at ${width}x${height}`, async ({ page, context }) => {
    await page.setViewportSize({ width, height });
    await page.goto("./");
    const link = await sampleLink(page);
    expect(link).toContain("/craps/#run1.");

    const other = await context.newPage();
    await other.setViewportSize({ width, height });
    await other.goto(link);
    await expect(other.getByRole("dialog", { name: "Runs" })).toBeVisible();
    const sheet = runsSheet(other);
    const opened = sheet.getByRole("region", { name: "Opened run" });
    await expect(opened.getByText("The Arnold")).toBeVisible();
    await expect(opened.getByText("Sample run, made up.")).toBeVisible();
    await expect(sheet.locator(".runs-statement")).toBeInViewport({ ratio: 1 });
    expect(other.url()).not.toContain("#");

    await opened.getByRole("button", { name: "Save" }).click();
    await expect(opened.getByRole("status")).toHaveText("Saved on this device.");
    await other.reload();
    const again = await openSheet(other);
    const list = again.getByRole("region", { name: "Saved on this device" });
    await expect(list.getByText("The Arnold, 17 rolls (sample)")).toBeVisible();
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
    await page.goto("./");
    const link = await sampleLink(page);
    await page.goto("about:blank");
    await page.goto(link.slice(0, -8));
    const opened = page.getByRole("region", { name: "Opened run" });
    await expect(opened.getByRole("alert")).toContainText("This run was not opened.");
    await expect(opened.getByRole("alert")).toContainText("damaged");
    await expect(opened.getByRole("button")).toHaveCount(0);
  });

  test("a downloaded file opens again, and a wrong file does not", async ({ page }) => {
    await page.goto("./");
    const sheet = await openSheet(page);
    const downloading = page.waitForEvent("download");
    await sheet.getByRole("button", { name: "Download file" }).click();
    const file = await (await downloading).path();

    const input = sheet.getByLabel("Open a run file");
    const opened = sheet.getByRole("region", { name: "Opened run" });
    await input.setInputFiles(file);
    await expect(opened.getByText("The Arnold")).toBeVisible();

    // Any file that is not a run.
    await input.setInputFiles("index.html");
    await expect(opened.getByRole("alert")).toContainText("It is not a craps run.");
  });

  test("the sample picture is a PNG", async ({ page }) => {
    await page.goto("./");
    const sheet = await openSheet(page);
    const downloading = page.waitForEvent("download");
    await sheet.getByRole("button", { name: "Sample result picture" }).click();
    const download = await downloading;
    expect(download.suggestedFilename()).toBe("craps-sample-results.png");
  });
});
