// Shared by the browser tests. The dice are seeded from crypto, so fixing that fixes a whole run.
import { expect, type Page } from "@playwright/test";

export const news = (page: Page) => page.locator(".news");
export const strip = (page: Page) => page.locator(".strip");
export const bankroll = (page: Page) => page.locator(".bankroll strong");
export const roll = (page: Page) => page.locator(".throw pb-button[variant=primary]");
export const spot = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).and(page.locator(".tap"));

/** Opens the page with the dice seed fixed, and with nothing animating unless asked. */
export async function open(page: Page, seed = 1, path = "./") {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript((byte) => {
    crypto.getRandomValues = <T extends ArrayBufferView | null>(array: T) => {
      if (array) new Uint8Array(array.buffer, array.byteOffset, array.byteLength).fill(byte);
      return array;
    };
  }, seed);
  await page.goto(path);
  await expect(roll(page)).toBeVisible();
}

export async function choose(page: Page, id: string) {
  await page.locator(".teach-bar > pb-button").nth(1).click();
  const row = page.locator(`details[data-strategy="${id}"]`);
  await row.locator("summary").click();
  await row.locator("pb-button").click();
  await expect(page.getByRole("dialog")).toBeHidden();
}

export const level = (page: Page, name: "Play" | "Coach" | "Auto bet" | "Full auto") =>
  page.locator("pb-choice", { hasText: name }).click();

/** Nothing may push the page past the phone's screen. */
export async function fits(page: Page) {
  const overflow = await page.evaluate(() => ({
    x: document.documentElement.scrollWidth - window.innerWidth,
    y: document.documentElement.scrollHeight - window.innerHeight,
  }));
  expect(overflow).toEqual({ x: 0, y: 0 });
}

/** Lets full auto play, on the test's clock, until the strip says what is asked for. */
export async function runUntil(page: Page, said: RegExp, ticks = 1200) {
  for (let i = 0; i < ticks; i++) {
    if (said.test((await strip(page).textContent()) ?? "")) return;
    await page.clock.runFor(700);
  }
  throw new Error(`never said ${said}: ${await strip(page).textContent()}`);
}
