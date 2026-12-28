// What the privacy note claims (docs/privacy.md, ADR 0013): nothing from elsewhere, nothing kept by playing.
import { expect, test } from "@playwright/test";

test("loads only its own files, and playing keeps nothing", async ({ page, context, baseURL }) => {
  const asked: string[] = [];
  context.on("request", (request) => asked.push(request.url()));

  await page.goto("./");
  await page.locator("pb-button", { hasText: "Roll" }).click();
  await page.getByRole("button", { name: "Runs", exact: true }).click();
  await expect(page.getByRole("button", { name: "Copy link" })).toBeVisible();

  const own = new URL(baseURL ?? page.url()).origin;
  expect(asked.filter((url) => /^https?:/.test(url) && new URL(url).origin !== own)).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});
