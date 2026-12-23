import { expect, test, type Locator, type Page } from "@playwright/test";

async function open(page: Page) {
  await page.goto("/play/kingdom-match");
  await page.waitForFunction(() => (window as { __kqMotion?: boolean }).__kqMotion === true);
}

const board = (page: Page) => page.getByRole("group", { name: /Kingdom Match board/ });
const wordOf = async (card: Locator) =>
  ((await card.getAttribute("aria-label")) ?? "").replace(/^Card \d+, /, "").replace(", matched", "");

/** Plays with perfect memory until the board is gone (the results screen replaces it). */
async function playToEnd(page: Page) {
  const cards = board(page).getByRole("button");
  const n = await cards.count();
  const seen = new Map<number, string>();
  for (let guard = 0; guard < 200 && (await board(page).count()) > 0; guard++) {
    const down: number[] = [];
    for (let i = 0; i < n; i++)
      if ((await cards.nth(i).getAttribute("aria-label"))?.endsWith("face down")) down.push(i);
    const known = new Map<string, number>();
    let pair: [number, number] | null = null;
    for (const i of down) {
      const w = seen.get(i);
      if (w === undefined) continue;
      const j = known.get(w);
      if (j !== undefined) {
        pair = [j, i];
        break;
      }
      known.set(w, i);
    }
    if (pair) {
      await cards.nth(pair[0]).click();
      await cards.nth(pair[1]).click();
      continue;
    }
    const a = down.find((i) => !seen.has(i))!;
    await cards.nth(a).click();
    seen.set(a, await wordOf(cards.nth(a)));
    const b = down.find((i) => i !== a && seen.get(i) === seen.get(a)) ?? down.find((i) => i !== a && !seen.has(i))!;
    await cards.nth(b).click();
    if ((await board(page).count()) === 0) return;
    seen.set(b, await wordOf(cards.nth(b)));
    if (seen.get(a) !== seen.get(b)) await page.waitForTimeout(1_000);
  }
}

test("solo: choose a board, clear it, see results and a personal best", async ({ page }) => {
  await open(page);
  await expect(async () => {
    await page.getByText("Easy", { exact: true }).click();
    await page.getByRole("button", { name: "Start game" }).click({ timeout: 1_000 });
    await expect(board(page).getByRole("button")).toHaveCount(12, { timeout: 1_000 });
  }).toPass();
  await playToEnd(page);
  await expect(page.getByRole("heading", { name: "Board cleared!" })).toBeVisible();
  await expect(page.getByText("New personal best!")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Verses you found" })).toBeVisible();
  await page.getByRole("button", { name: "Change settings" }).click();
  await expect(page.getByText(/Best: \d+ moves/)).toBeVisible();
});

test("two players: a miss passes the turn, the winner is announced", async ({ page }) => {
  await open(page);
  await expect(async () => {
    await page.getByText("With friends").click();
    await expect(page.getByLabel("Player 1 name")).toBeVisible({ timeout: 1_000 });
  }).toPass();
  await page.getByLabel("Player 1 name").fill("Ada");
  await page.getByLabel("Player 2 name").fill("Tobi");
  await page.getByRole("button", { name: "Start game" }).click();
  const scores = page.getByRole("list", { name: "Scores" });
  await expect(scores.locator("[aria-current]")).toContainText("Ada");

  // Flip pairs of unseen cards until one is a miss, then it must be Tobi's turn.
  const cards = board(page).getByRole("button");
  for (let i = 0; i < 16; i += 2) {
    await cards.nth(i).click();
    await cards.nth(i + 1).click();
    if ((await wordOf(cards.nth(i))) !== (await wordOf(cards.nth(i + 1)))) break;
  }
  await expect(scores.locator("[aria-current]")).toContainText("Tobi");

  await playToEnd(page);
  await expect(page.getByRole("heading", { name: /wins!|tie!/ })).toBeVisible();
});

test("phones: the verse banner shows after a match and hides on the next flip", async ({ page, isMobile }) => {
  test.skip(!isMobile, "on wide screens the verse sits beside the board");
  await open(page);
  await expect(async () => {
    await page.getByRole("button", { name: "Start game" }).click({ timeout: 1_000 });
    await expect(board(page)).toBeVisible({ timeout: 1_000 });
  }).toPass();
  const cards = board(page).getByRole("button");
  const n = await cards.count();
  // Find a pair by peeking: flip card 0 then each other card until it matches.
  await cards.nth(0).click();
  const first = await wordOf(cards.nth(0));
  for (let j = 1; j < n; j++) {
    await cards.nth(j).click();
    if ((await wordOf(cards.nth(j))) === first) break;
    await page.waitForTimeout(1_000);
    await cards.nth(0).click();
  }
  const verse = page.getByRole("complementary", { name: "Verse" });
  await expect(verse).toBeVisible();
  const next = board(page)
    .getByRole("button", { name: /face down/ })
    .first();
  await next.click();
  await expect(verse).toBeHidden();
});

test("keyboard: arrows move between cards and Enter flips", async ({ page }) => {
  await open(page);
  await expect(async () => {
    await page.getByRole("button", { name: "Start game" }).click({ timeout: 1_000 });
    await expect(board(page)).toBeVisible({ timeout: 1_000 });
  }).toPass();
  const cards = board(page).getByRole("button");
  await cards.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(cards.nth(1)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(cards.nth(1)).not.toHaveAccessibleName(/face down/);
});
