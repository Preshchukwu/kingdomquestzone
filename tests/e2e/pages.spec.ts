import { expect, test, type Page } from "@playwright/test";

async function gotoHydrated(page: Page, url: string) {
  await page.goto(url);
  await page.waitForFunction(() => (window as { __kqMotion?: boolean }).__kqMotion === true);
}

const PAGES = [
  ["/games", /Two games/],
  ["/games/truth-or-dare", /Truth or Dare: Spirit Quest/],
  ["/games/kingdom-match", /Kingdom Match/],
  ["/shop", /Take the quest/],
  ["/shop/spirit-quest-deck", /Truth or Dare: Spirit Quest/],
  ["/how-to-order", /Ordering is/],
  ["/about", /Fun that keeps/],
  ["/events", /Bring Kingdom Quest/],
  ["/cart", /Your cart/],
  ["/checkout", /Checkout/],
  ["/sign-in", /Welcome back/],
  ["/account", /Your account/],
  ["/play", /My games/],
] as const;

for (const [path, heading] of PAGES) {
  test(`${path} renders with one h1, header and footer`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
  });
}

test("unknown product shows the not-found page, kept out of search", async ({ page }) => {
  // With Cache Components the shell may stream first, so the status can be 200 ("soft 404");
  // Next.js then adds noindex. See node_modules/next/dist/docs/.../loading.md#status-codes.
  const res = await page.goto("/shop/not-a-product");
  expect([200, 404]).toContain(res?.status());
  await expect(page.getByRole("heading", { name: "This page wandered off." })).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
});

test("logo goes home and the menu has no Home tab", async ({ page, isMobile }) => {
  await page.goto("/about");
  const nav = page.getByRole("navigation", { name: "Main" });
  if (!isMobile) await expect(nav.getByRole("link", { name: "Home", exact: true })).toHaveCount(0);
  await nav.getByRole("link", { name: "Kingdom Quest Zone, home" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("desktop menu marks the current page", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop links are hidden on phones");
  await page.goto("/shop/spirit-quest-deck");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Shop" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("phone menu opens, navigates and closes with Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the menu button only shows below lg");
  await gotoHydrated(page, "/");
  const open = page.getByRole("button", { name: "Open menu" });
  await expect(async () => {
    await open.click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible({ timeout: 1_000 });
  }).toPass();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  await open.click();
  await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "How to order" }).click();
  await expect(page).toHaveURL(/\/how-to-order$/);
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
});

test("booking form: empty submit shows friendly errors and focuses the first one", async ({ page }) => {
  await gotoHydrated(page, "/events");
  const form = page.locator("#request form");
  await expect(async () => {
    await form.getByRole("button", { name: "Send my request" }).click();
    await expect(form.getByText("Please tell us your name.")).toBeVisible({ timeout: 1_000 });
  }).toPass();
  await expect(form.getByLabel("Your name")).toBeFocused();
  await expect(form.getByText("Please enter a valid email address.")).toBeVisible();
});

test("planner hands guests and age group to the booking form", async ({ page }) => {
  await gotoHydrated(page, "/events?guests=35&ageGroup=teens#request");
  const form = page.locator("#request form");
  await expect(form.getByLabel("Number of guests")).toHaveValue("35");
  await expect(form.getByLabel("Who's coming?")).toHaveValue("teens");
});

test("cart: preview sample items, change quantity, remove", async ({ page }) => {
  await gotoHydrated(page, "/cart");
  await expect(async () => {
    await page.getByRole("button", { name: /sample items/ }).click({ timeout: 1_000 });
    await expect(page.getByRole("button", { name: "Increase quantity" })).toBeVisible({ timeout: 1_000 });
  }).toPass();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(page.getByRole("group", { name: /Quantity of/ })).toContainText("2");
  await page.reload();
  await expect(page.getByRole("group", { name: /Quantity of/ })).toContainText("2");
  const remove = page.getByRole("button", { name: "Remove" });
  await remove.first().click();
  await expect(remove).toHaveCount(1);
  await remove.first().click();
  await expect(page.getByRole("heading", { name: "Your cart is empty." })).toBeVisible();
});
