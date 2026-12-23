import { expect, test, type Page } from "@playwright/test";

const ready = (page: Page) => page.waitForFunction(() => (window as { __kqMotion?: boolean }).__kqMotion === true);
const back = (page: Page) => page.getByRole("link", { name: "Back" });

test("Back returns to the game page the player came from", async ({ page }) => {
  await page.goto("/games/truth-or-dare");
  await ready(page);
  await page.getByRole("link", { name: "Play the full game" }).click();
  await expect(page).toHaveURL(/\/play\/truth-or-dare$/);
  await ready(page);
  await expect(back(page)).toHaveAttribute("href", "/games/truth-or-dare");
  await back(page).click();
  await expect(page).toHaveURL(/\/games\/truth-or-dare$/);
});

test("Back returns to the homepage when the game was opened from there", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  // A real visitor is on the page far longer than it takes to remember it; the test must wait for that.
  await page.waitForFunction(() => sessionStorage.getItem("kq:last-page:v1") === "/");
  await page.goto("/play/kingdom-match");
  await ready(page);
  await expect(back(page)).toHaveAttribute("href", "/");
});

test("a game opened straight from a link goes Back to its own page", async ({ page }) => {
  await page.goto("/play/kingdom-match");
  await ready(page);
  await expect(back(page)).toHaveAttribute("href", "/games/kingdom-match");
  await back(page).click();
  await expect(page).toHaveURL(/\/games\/kingdom-match$/);
});

test("detail pages link back to their lists", async ({ page }) => {
  await page.goto("/games/truth-or-dare");
  await page.locator("#main").getByRole("link", { name: "All games", exact: true }).click();
  await expect(page).toHaveURL(/\/games$/);
  await page.goto("/shop/spirit-quest-deck");
  await page.locator("#main").getByRole("link", { name: "All products", exact: true }).click();
  await expect(page).toHaveURL(/\/shop$/);
});
