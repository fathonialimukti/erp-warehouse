import { test, expect } from "@playwright/test";

/**
 * Public surface — landing hero, every marketing page, login, and the
 * anonymous unknown-URL redirect.
 *
 * The hero canvas is being rewritten concurrently (procedural R3F), so this
 * spec only asserts that it mounts with a real box and that no uncaught page
 * error escapes. No pixel or WebGL capability assertions.
 *
 * Redesign routes (feature-module and solution-segment spokes, customers,
 * trust pages) render through the same loop; unknown module/segment slugs
 * redirect to their hubs, an unknown customer slug shows the empty state,
 * and the shared header/footer/shell behaviour is asserted separately below.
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
    // The landing page renders inside the shared marketing shell
    // (MarketingLayout), so it has the same <main> as the group below.
    hasMarketingMain: true,
    hasCanvas: true,
  },
  { name: "features", path: "/features", hasMarketingMain: true },
  {
    name: "features-receive",
    path: "/features/receive",
    hasMarketingMain: true,
  },
  {
    name: "features-putaway-inventory",
    path: "/features/putaway-inventory",
    hasMarketingMain: true,
  },
  { name: "features-pick", path: "/features/pick", hasMarketingMain: true },
  {
    name: "features-pack-ship",
    path: "/features/pack-ship",
    hasMarketingMain: true,
  },
  {
    name: "features-returns",
    path: "/features/returns",
    hasMarketingMain: true,
  },
  { name: "solutions", path: "/solutions", hasMarketingMain: true },
  { name: "solutions-3pl", path: "/solutions/3pl", hasMarketingMain: true },
  {
    name: "solutions-brand-ecommerce",
    path: "/solutions/brand-ecommerce",
    hasMarketingMain: true,
  },
  {
    name: "solutions-retail-wholesale",
    path: "/solutions/retail-wholesale",
    hasMarketingMain: true,
  },
  { name: "customers", path: "/customers", hasMarketingMain: true },
  { name: "pricing", path: "/pricing", hasMarketingMain: true },
  { name: "about", path: "/about", hasMarketingMain: true },
  { name: "contact", path: "/contact", hasMarketingMain: true },
  { name: "faq", path: "/faq", hasMarketingMain: true },
  { name: "security", path: "/security", hasMarketingMain: true },
  { name: "integrations", path: "/integrations", hasMarketingMain: true },
  { name: "compare", path: "/compare", hasMarketingMain: true },
  { name: "demo", path: "/demo", hasMarketingMain: true },
  { name: "resources", path: "/resources", hasMarketingMain: true },
  { name: "privacy", path: "/privacy", hasMarketingMain: true },
  { name: "terms", path: "/terms", hasMarketingMain: true },
  { name: "cookies", path: "/cookies", hasMarketingMain: true },
  { name: "dpa", path: "/dpa", hasMarketingMain: true },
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

      // A spoke that fell back to its hub would render just as well — pin the
      // URL so only the requested page counts as rendered.
      await expect(page).toHaveURL(new RegExp(`${route.path}$`), {
        timeout: 20000,
      });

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

  test("unknown feature module redirects to the features hub", async ({
    page,
  }) => {
    await page.goto("/features/this-module-does-not-exist");
    await expect(page).toHaveURL(/\/features$/, { timeout: 20000 });
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({
      timeout: 20000,
    });
    await expect(page.locator("main")).toBeAttached({ timeout: 20000 });
  });

  test("unknown solution segment redirects to the solutions hub", async ({
    page,
  }) => {
    await page.goto("/solutions/this-segment-does-not-exist");
    await expect(page).toHaveURL(/\/solutions$/, { timeout: 20000 });
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({
      timeout: 20000,
    });
    await expect(page.locator("main")).toBeAttached({ timeout: 20000 });
  });

  test("unknown customer slug shows the not-published empty state", async ({
    page,
  }) => {
    await page.goto("/customers/this-story-does-not-exist");
    // No published stories exist yet, so any slug renders the honest empty
    // state in place — it must not redirect away or invent a story.
    await expect(page).toHaveURL(/\/customers\/this-story-does-not-exist$/, {
      timeout: 20000,
    });
    await expect(
      page.getByRole("heading", { name: /not published yet/i }).first(),
    ).toBeVisible({ timeout: 20000 });
    await expect(page.locator("main")).toBeAttached({ timeout: 20000 });
  });

  test("header and footer links are real routes, never fragments", async ({
    page,
  }) => {
    await page.goto("/features");

    const hrefsOf = (selector: string) =>
      page
        .locator(selector)
        .evaluateAll((elements) =>
          elements.map((element) => element.getAttribute("href")),
        );
    const headerHrefs = await hrefsOf("header a[href]");
    const footerHrefs = await hrefsOf("footer a[href]");

    for (const href of [...headerHrefs, ...footerHrefs]) {
      expect(
        href,
        "every header/footer link should carry an href",
      ).not.toBeNull();
      expect(
        href?.startsWith("#"),
        `header/footer href "${href}" should not be a fragment`,
      ).toBe(false);
      expect(
        href?.startsWith("/"),
        `header/footer href "${href}" should be a real route`,
      ).toBe(true);
      expect(
        href?.includes("<"),
        `header/footer href "${href}" should not be a route pattern`,
      ).toBe(false);
    }

    for (const hub of [
      "/",
      "/features",
      "/solutions",
      "/pricing",
      "/customers",
      "/resources",
      "/about",
      "/contact",
      "/login",
    ]) {
      expect(headerHrefs, `header should link to ${hub}`).toContain(hub);
    }

    for (const leaf of [
      "/features/receive",
      "/features/putaway-inventory",
      "/features/pick",
      "/features/pack-ship",
      "/features/returns",
      "/solutions/3pl",
      "/solutions/brand-ecommerce",
      "/customers",
      "/pricing",
      "/faq",
      "/security",
      "/integrations",
      "/compare",
      "/privacy",
      "/terms",
      "/cookies",
      "/dpa",
      "/demo",
      "/login",
    ]) {
      expect(footerHrefs, `footer should link to ${leaf}`).toContain(leaf);
    }
  });

  test("desktop disclosure trigger exposes aria-expanded and navigates", async ({
    page,
  }) => {
    await page.goto("/features");

    const trigger = page.getByRole("button", { name: /^platform$/i });
    await expect(trigger).toBeAttached({ timeout: 20000 });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    await trigger.focus();
    await trigger.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true", {
      timeout: 20000,
    });

    const panelId = await trigger.getAttribute("aria-controls");
    const receiveLink = page.locator(`#${panelId} a[href="/features/receive"]`);
    await expect(receiveLink).toBeVisible({ timeout: 20000 });
    await receiveLink.click();

    await expect(page).toHaveURL(/\/features\/receive$/, { timeout: 20000 });
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({
      timeout: 20000,
    });
  });

  test("mobile menu opens and closes", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/features");

    const menuButton = page.locator(
      'header button[aria-controls="mobile-nav"]',
    );
    await expect(menuButton).toBeVisible({ timeout: 20000 });
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await menuButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true", {
      timeout: 20000,
    });
    await expect(page.locator("#mobile-nav")).toBeVisible({ timeout: 20000 });

    await page.getByRole("button", { name: /close/i }).click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false", {
      timeout: 20000,
    });
    await expect(page.locator("#mobile-nav")).toBeHidden({ timeout: 20000 });
  });

  test("skip link targets the main content", async ({ page }) => {
    await page.goto("/features");

    const skipLink = page.locator('a[href="#main-content"]').first();
    await expect(skipLink).toBeAttached({ timeout: 20000 });
    await expect(page.locator("#main-content")).toBeAttached();

    await skipLink.focus();
    await expect(skipLink).toBeFocused();
    await skipLink.press("Enter");

    await expect
      .poll(() => page.evaluate(() => window.location.hash))
      .toBe("#main-content");
  });
});
