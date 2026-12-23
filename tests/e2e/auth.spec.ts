import { expect, test, type Page } from "@playwright/test";

/** Supabase Auth is mocked here: tests never send real emails or touch the real project. */
async function mockSupabase(page: Page, verify: { status: number; body: object }) {
  await page.route("**/auth/v1/otp**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
  );
  await page.route("**/auth/v1/verify**", (route) =>
    route.fulfill({ status: verify.status, contentType: "application/json", body: JSON.stringify(verify.body) }),
  );
}

const ready = (page: Page) => page.waitForFunction(() => (window as { __kqMotion?: boolean }).__kqMotion === true);

test("signed-out visitors to /account are sent to sign-in, and come back after", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Welcome back/);
});

test("sign-in: checks the email, sends a code, explains a wrong code", async ({ page }) => {
  await mockSupabase(page, {
    status: 403,
    body: { code: "otp_expired", error_code: "otp_expired", msg: "Token has expired or is invalid" },
  });
  await page.goto("/sign-in?next=/play");
  await ready(page);

  await expect(async () => {
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByRole("button", { name: "Email me a code" }).click();
    await expect(page.getByText("Please enter a valid email address.")).toBeVisible({ timeout: 1_000 });
  }).toPass();

  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByRole("button", { name: "Email me a code" }).click();
  await expect(page.getByText("We sent a code to")).toContainText("ada@example.com");

  await page.getByLabel("Code from the email").fill("12");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Enter the code from the email (numbers only).")).toBeVisible();

  await page.getByLabel("Code from the email").fill("123456");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(/That code didn't work or has expired/)).toBeVisible();

  await page.getByRole("button", { name: "Use a different email" }).click();
  await expect(page.getByLabel("Email")).toHaveValue("ada@example.com");
});

test("My games shows a Sign in button when signed out", async ({ page }) => {
  await page.goto("/play");
  await expect(page.locator("#main").getByRole("link", { name: "Sign in" })).toHaveAttribute(
    "href",
    "/sign-in?next=/play",
  );
});
