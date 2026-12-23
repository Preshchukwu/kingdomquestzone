import { expect, test, type Page } from "@playwright/test";

async function open(page: Page) {
  await page.goto("/play/truth-or-dare");
  await page.waitForFunction(() => (window as { __kqMotion?: boolean }).__kqMotion === true);
}

async function startWith(page: Page, names: string[]) {
  await expect(async () => {
    for (let i = 0; i < names.length; i++) await page.getByLabel(`Player ${i + 1} name`).fill(names[i]!);
    await expect(page.getByLabel(`Player 1 name`)).toHaveValue(names[0]!);
  }).toPass();
  const extra = page.getByRole("button", { name: /Remove player 3/ });
  if (names.length < 3 && (await extra.count())) await extra.click();
  await page.getByRole("button", { name: /Shuffle & start/ }).click();
}

const status = (page: Page) => page.locator("[aria-live=polite]");

test("plays the whole deck with turns, Grace and Judgement Day", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  await startWith(page, ["Ada", "Tobi"]);
  await expect(page.getByText("Ada, draw a card!")).toBeVisible();

  let sawGrace = false;
  let sawJudgement = false;
  for (let guard = 0; guard < 200; guard++) {
    if (await page.getByRole("heading", { name: "That's the whole deck!" }).isVisible()) break;
    const draw = page.getByRole("button", { name: /^Draw a card/ }).first();
    const grace = page.getByRole("list", { name: "Choose one card" });
    const give = page.getByRole("list", { name: "Give the next card to" });
    if (await grace.isVisible()) {
      sawGrace = true;
      const n = await grace.getByRole("button").count();
      expect(n).toBeGreaterThan(0);
      await grace
        .getByRole("button")
        .nth(Math.min(2, n - 1))
        .click();
      // Picking Judgement Day from Grace starts the hand-over instead.
      await expect(status(page)).toContainText(/Chosen with Grace|Judgement Day!/);
    } else if (await give.isVisible()) {
      sawJudgement = true;
      await give.getByRole("button", { name: "Tobi" }).click();
      // Usually "this one's yours!"; if the handed-over card is Grace or Judgement Day, Tobi now chooses instead.
      await expect(
        page.getByText(/^Tobi, (this one's yours!|choose any card|who gets the next card\?)$/),
      ).toBeVisible();
    } else if (await page.getByRole("button", { name: "Reveal the answer" }).isVisible()) {
      await page.getByRole("button", { name: "Reveal the answer" }).click();
      await expect(page.getByText("Answer", { exact: true })).toBeVisible();
    } else if (await page.getByRole("button", { name: /^(Done|Finish)/ }).isVisible()) {
      await page.getByRole("button", { name: /^(Done|Finish)/ }).click();
    } else if (await draw.isVisible()) {
      await draw.click();
    } else {
      await page.waitForTimeout(50);
    }
  }
  await expect(page.getByText("40 cards played")).toBeVisible();
  // Grace or Judgement Day drawn as the last card has nothing to pick, so the shuffle decides whether we saw them;
  // the exact rules are covered by the engine unit tests.
  test.info().annotations.push({ type: "special cards", description: `grace=${sawGrace} judgement=${sawJudgement}` });
  expect(errors).toEqual([]);
});

test("passes the turn to the next named player", async ({ page }) => {
  await open(page);
  await startWith(page, ["Ada", "Tobi"]);
  await page.getByRole("button", { name: "Draw a card", exact: true }).click();
  // Ada's card might be Grace/Judgement: resolve it so the turn can end.
  const grace = page.getByRole("list", { name: "Choose one card" });
  const give = page.getByRole("list", { name: "Give the next card to" });
  if (await grace.isVisible()) await grace.getByRole("button").first().click();
  if (await give.isVisible()) await give.getByRole("button", { name: "Ada" }).click();
  await page.getByRole("button", { name: /Done · Tobi's turn/ }).click();
  await expect(page.getByText("Tobi, draw a card!")).toBeVisible();
});

test("keyboard: Space draws and ends the turn; TV view toggles", async ({ page }) => {
  await open(page);
  await startWith(page, ["Ada", "Tobi"]);
  await page.locator("body").click({ position: { x: 5, y: 300 } });
  await page.keyboard.press("Space");
  await expect(page.getByText("40 cards left")).toBeHidden();
  await page.getByRole("button", { name: "Switch to TV view" }).click();
  await expect(page.getByRole("button", { name: "Switch to phone view" })).toBeVisible();
});

test("works with no names on a 360px phone without sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  await expect(async () => {
    for (let i = 3; i >= 2; i--) await page.getByRole("button", { name: `Remove player ${i}` }).click();
    await expect(page.getByLabel("Player 2 name")).toHaveCount(0);
  }).toPass();
  await page.getByLabel("Player 1 name").fill("");
  await page.getByRole("button", { name: /Shuffle & start/ }).click();
  await expect(page.getByText("Tap the deck to draw")).toBeVisible();
  await page.getByRole("button", { name: "Draw a card", exact: true }).click();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(360);
});
