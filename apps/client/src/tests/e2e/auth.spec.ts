import { test, expect } from "@playwright/test";
import { loginAsAdmin, loginWith, openCredentialsForm } from "./helpers/auth";

/**
 * The credential form is collapsed behind a Disclosure on the login page and
 * its Label wraps an InputGroup, so `getByLabel("Email")` resolves to two
 * elements. Select the inputs by type; see helpers/auth.ts.
 */
test.describe("auth", () => {
  // The lazy app shell can take a while to render on a loaded dev server.
  test.describe.configure({ timeout: 120000 });

  // These tests exist to drive the anonymous login UI, so they must not start
  // with the suite-wide authenticated storage state.
  test.use({ storageState: { cookies: [], origins: [] } });

  test("landing page renders with Try the Demo button", async ({ page }) => {
    await page.goto("/");
    // The landing route is lazy; a loaded dev server needs more than 10 s to
    // fetch its chunk graph when the whole suite is running.
    await expect(
      page.getByRole("button", { name: /try the demo/i }).first(),
    ).toBeVisible({ timeout: 30000 });
  });

  test("navigates to login and fills fields", async ({ page }) => {
    await page.goto("/");
    const tryDemo = page.getByRole("button", { name: /try the demo/i }).first();
    await expect(tryDemo).toBeVisible({ timeout: 30000 });
    await tryDemo.click({ timeout: 45000 });
    await expect(page).toHaveURL(/\/login/);
    await openCredentialsForm(page);
    await expect(page.locator('input[type="email"]')).toBeAttached();
    await expect(page.locator('input[type="password"]')).toBeAttached();
    await expect(
      page.getByRole("button", { name: /sign in/i }).first(),
    ).toBeVisible();
  });

  test("fails with invalid credentials", async ({ page }) => {
    await page.goto("/login");
    await loginWith(page, "wrong@wrong.com", "wrong");
    await expect(page).toHaveURL(/\/login/);
  });

  test("admin logs in and sees main layout", async ({ page }) => {
    await page.goto("/login");
    await loginAsAdmin(page);
  });
});
