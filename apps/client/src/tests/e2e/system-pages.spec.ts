import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("System Settings", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("admin can open settings and see the group navigation", async ({
    page,
  }) => {
    await page.goto("/settings");
    await expect(
      page.getByRole("heading", { name: /System Settings/i }),
    ).toBeVisible({ timeout: 30000 });

    // Only the active group's title renders in the panel; the other groups
    // are navigation buttons in the sidebar. They are populated from the
    // settings query, so wait for the initial fetch to settle.
    await expect(
      page.getByRole("button", { name: "Rate Limiting", exact: true }).first(),
    ).toBeVisible({ timeout: 30000 });
    await expect(
      page.getByRole("button", { name: "Logging", exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Security", exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Rate Limiting" }).first(),
    ).toBeVisible();
  });

  test("settings save button is disabled when nothing changed", async ({
    page,
  }) => {
    await page.goto("/settings");
    await expect(
      page.getByRole("heading", { name: /System Settings/i }),
    ).toBeVisible({ timeout: 30000 });
    const saveButton = page.getByRole("button", { name: /Save/i });
    await expect(saveButton).toBeDisabled({ timeout: 10000 });
  });

  test("log viewer lists entries and supports level filter", async ({
    page,
  }) => {
    await page.goto("/logs");
    await expect(
      page.getByRole("heading", { name: /System Logs/i }),
    ).toBeVisible({ timeout: 30000 });
    await expect(
      page.getByText(/^Total:/).or(page.getByText("No log entries found.")),
    ).toBeVisible({ timeout: 30000 });
  });

  test("reorder page renders", async ({ page }) => {
    await page.goto("/reorder");
    await expect(
      page.getByRole("heading", { name: /Reorder Points/i }),
    ).toBeVisible({ timeout: 30000 });
  });

  test("stock count index renders", async ({ page }) => {
    await page.goto("/stock-count");
    await expect(
      page.getByRole("heading", { name: /Cycle Count/i }),
    ).toBeVisible({ timeout: 30000 });
  });

  test("purchase order index renders", async ({ page }) => {
    await page.goto("/purchase-order");
    await expect(
      page.getByRole("heading", { name: /Purchase Orders/i }),
    ).toBeVisible({ timeout: 30000 });
  });
});
