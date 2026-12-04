import { test, expect } from "@playwright/test";

/**
 * Public surface — landing hero, every marketing page, login, and the
 * anonymous unknown-URL redirect.
 *
 * The hero canvas is being rewritten concurrently (procedural R3F), so this
 * spec only asserts that it mounts with a real box and that no uncaught page
 * error escapes. No pixel or WebGL capability assertions.
 */

interface PublicPage {
  name: string;
  path: string;
  hasMarketingMain: boolean;
  hasCanvas?: boolean;
}

const PUBLIC_PAGES: PublicPage[] = [
  {
    name: "landing",
    path: "/",
    // The landing page owns its own shell (navbar/footer inline), so it has
    // no <main> element — unlike the marketing group below.
    hasMarketingMain: false,
    hasCanvas: true,
  },
  { name: "features", path: "/features", hasMarketingMain: true },
  { name: "pricing", path: "/pricing", hasMarketingMain: true },
  { name: "about", path: "/about", hasMarketingMain: true },
  { name: "contact", path: "/contact", hasMarketingMain: true },
  { name: "faq", path: "/faq", hasMarketingMain: true },
  { name: "privacy", path: "/privacy", hasMarketingMain: true },
  { name: "terms", path: "/terms", hasMarketingMain: true },
  { name: "login", path: "/login", hasMarketingMain: true },
];

test.describe("public pages", () => {
  // Public routes must be exercised as an anonymous visitor, not with the
  // suite-wide authenticated storage state.
  test.use({ storageState: { cookies: [], origins: [] } });

  test.setTimeout(60000);

  for (const route of PUBLIC_PAGES) {
    test(`${route.name} renders`, async ({ page }) => {
      const pageErrors: Error[] = [];
      page.on("pageerror", (error) => pageErrors.push(error));

      const response = await page.goto(route.path);
      expect(
        response?.status(),
        `${route.path} should serve a successful document`,
      ).toBeLessThan(400);

      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible(
        { timeout: 20000 },
      );

      if (route.hasMarketingMain) {
        await expect(page.locator("main")).toBeAttached({ timeout: 20000 });
      }

      if (route.hasCanvas) {
        const canvas = page.locator("canvas").first();
        await expect(canvas).toBeAttached({ timeout: 30000 });
        const box = await canvas.boundingBox();
        expect(
          box?.width ?? 0,
          "hero canvas should have width",
        ).toBeGreaterThan(0);
        expect(
          box?.height ?? 0,
          "hero canvas should have height",
        ).toBeGreaterThan(0);
      }

      // Let the lazy hero scene / page chunks settle before reading errors.
      await page.waitForTimeout(500);
      expect(
        pageErrors.map((error) => error.message),
        `uncaught page errors on ${route.path}`,
      ).toEqual([]);
    });
  }

  test("login page exposes the credential inputs", async ({ page }) => {
    await page.goto("/login");
    // The credential form starts collapsed behind a disclosure; the inputs
    // are in the DOM but hidden until the user expands it.
    await expect(
      page.getByRole("button", { name: /continue with email/i }).first(),
    ).toBeVisible({ timeout: 20000 });
    await expect(page.locator('input[type="email"]')).toBeAttached();
    await expect(page.locator('input[type="password"]')).toBeAttached();
  });

  test("anonymous unknown URL redirects to login", async ({ page }) => {
    await page.goto("/this-page-does-not-exist");
    await expect(page).toHaveURL(/\/login$/, { timeout: 20000 });
    await expect(page.locator("main")).toBeAttached({ timeout: 20000 });
  });
});
