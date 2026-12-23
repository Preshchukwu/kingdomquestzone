import { expect, test } from "@playwright/test";

const hero = (page: import("@playwright/test").Page) => page.locator("section[aria-labelledby='hero-title']");

/** Navigate and wait for React hydration (MotionRoot sets the flag on mount), so clicks are not lost. */
async function gotoHydrated(page: import("@playwright/test").Page, url: string) {
  await page.goto(url);
  await page.waitForFunction(() => (window as { __kqMotion?: boolean }).__kqMotion === true);
}

test("hero intro finishes: headline, CTAs and cards visible, sky gone", async ({ page }) => {
  // Runs on both projects. Regression: on touch phones the timeline once never started.
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Kingdom heart");
  await expect(page.getByRole("link", { name: "Book us for your event" })).toBeVisible({ timeout: 8_000 });
  await expect(hero(page).locator("[data-hero-sky]")).toBeHidden({ timeout: 8_000 });
  await expect(hero(page).locator("[data-hero-deal]").last()).toBeVisible();
});

test("lite mode skips the sky drop and still reveals everything", async ({ page }) => {
  await page.goto("/?lite");
  await expect(page.locator("html")).toHaveClass(/\blite\b/);
  await expect(page.getByRole("link", { name: "Book us for your event" })).toBeVisible({ timeout: 6_000 });
  await expect(hero(page).locator("[data-hero-sky]")).toBeHidden();
});

test("reduced motion shows the final state immediately", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/js-motion/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Book us for your event" })).toBeVisible();
  await context.close();
});

test("content is readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Book us for your event" })).toBeVisible();
  await expect(hero(page).locator("[data-hero-sky]")).toBeHidden();
  await context.close();
});

test.describe("merry heart section", () => {
  test("verse is a real blockquote that reads as one sentence", async ({ page }) => {
    await page.goto("/");
    const quote = page.locator("#quest blockquote");
    await expect(quote).toContainText("A merry heart doeth good like a medicine:");
    await expect(quote).toContainText("but a broken spirit drieth the bones.");
    await expect(page.locator("#quest [data-merry-verse] figcaption")).toContainText("Proverbs 17:22");
  });

  test("outside production, missing event photos show marked TODO(content) placeholders", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#quest [data-placeholder='event-photo']").first()).toContainText("TODO(content)");
  });

  test("reduced motion: every verse word is fully visible", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await page.locator("#quest").scrollIntoViewIfNeeded();
    const opacities = await page
      .locator("#quest [data-word]")
      .evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).opacity)));
    expect(opacities.every((o) => o === 1)).toBe(true);
    await context.close();
  });
});

test.describe("homepage sections", () => {
  test("every section renders, in blueprint order", async ({ page }) => {
    await page.goto("/");
    const ids = await page.locator("main section[id]").evaluateAll((els) => els.map((el) => el.id));
    const order = ["quest", "flow", "cards", "play", "plan", "shop", "proof", "book"];
    expect(ids.filter((id) => order.includes(id))).toEqual(order);
    await expect(page.getByRole("contentinfo")).toContainText("@kingdomquestzone");
  });

  test("Kingdom Match demo: flipping two cards counts one move", async ({ page }) => {
    await gotoHydrated(page, "/#play");
    const play = page.locator("#play");
    const board = play.getByRole("group", { name: /Kingdom Match board/ });
    const moves = play.getByText("Moves", { exact: true }).locator("xpath=following-sibling::p");
    await expect(moves).toHaveText("0");
    // Retry the first flip: a click can land before this island hydrates (or before the mount shuffle).
    await expect(async () => {
      await board.getByRole("button").nth(0).click();
      await expect(board.getByRole("button").nth(0)).not.toHaveAccessibleName(/face down/, { timeout: 1_000 });
    }).toPass();
    await board.getByRole("button").nth(1).click();
    await expect(moves).toHaveText("1");
  });

  test("Kingdom Match board is keyboard playable", async ({ page }) => {
    await gotoHydrated(page, "/#play");
    const board = page.locator("#play").getByRole("group", { name: /Kingdom Match board/ });
    await expect(async () => {
      await board.getByRole("button").first().focus();
      await page.keyboard.press("ArrowRight");
      await expect(board.getByRole("button").nth(1)).toBeFocused({ timeout: 1_000 });
      await page.keyboard.press("Enter");
      await expect(board.getByRole("button").nth(1)).not.toHaveAccessibleName(/face down/, { timeout: 1_000 });
    }).toPass();
  });

  test("Draw a card tab deals a sample card", async ({ page }) => {
    await gotoHydrated(page, "/#play");
    const play = page.locator("#play");
    await expect(async () => {
      await play.getByRole("tab", { name: "Draw a card" }).click();
      await play.getByRole("button", { name: "Draw a card" }).click({ timeout: 1_000 });
      await expect(play.getByRole("button", { name: "Draw another" })).toBeVisible({ timeout: 1_000 });
    }).toPass();
  });

  test("party planner updates the guest count and the request link", async ({ page }) => {
    await gotoHydrated(page, "/#plan");
    const plan = page.locator("#plan");
    const slider = plan.getByRole("slider", { name: "How many guests?" });
    const cta = plan.getByRole("link", { name: "Request this party" });
    await expect(async () => {
      await slider.fill("60");
      await plan.locator("label").filter({ hasText: "Couples" }).click();
      await expect(cta).toHaveAttribute("href", "/events?guests=60&ageGroup=couples#request", { timeout: 1_000 });
    }).toPass();
    await expect(plan.locator("output")).toHaveText("60");
  });

  test("shop shows no fake prices: unpriced products are 'Coming soon'", async ({ page }) => {
    await page.goto("/#shop");
    const shop = page.locator("#shop");
    await expect(shop.getByText("Coming soon").first()).toBeVisible();
    await expect(shop).not.toContainText("₦");
  });

  test("outside production, proof shows a marked TODO(content) placeholder", async ({ page }) => {
    await page.goto("/#proof");
    await expect(page.locator("#proof")).toContainText("TODO(content)");
  });

  test("reduced motion: card faces, booking CTA and footer are all visible", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await page.locator("#cards").scrollIntoViewIfNeeded();
    await expect(page.locator("#cards").getByText("TRUTH", { exact: true }).first()).toBeVisible();
    await page.locator("#book").scrollIntoViewIfNeeded();
    await expect(page.locator("#book").getByRole("link").first()).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await context.close();
  });
});

test("Kingdom Match demo is one free game: a returning player is pointed to the full game", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("kq:match-demo-done:v1", "1"));
  await gotoHydrated(page, "/#play");
  const play = page.locator("#play");
  await expect(play.getByText("You've had your free round!")).toBeVisible();
  await expect(play.getByRole("link", { name: "Get the full game" })).toBeVisible();
  await expect(play.getByRole("button", { name: /Shuffle & restart/ })).toHaveCount(0);
});
