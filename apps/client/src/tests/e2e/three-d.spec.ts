import { test, expect, type Page } from "@playwright/test";

import { prisma } from "../../../../server/src/lib/prisma.js";
import { loginAsAdmin } from "./helpers/auth";

/**
 * 3D routes after the GLB → procedural R3F migration.
 *
 * These are mount + wiring checks only: a <canvas> attached with a real box
 * and a *live* WebGL context, the side panels open, and no uncaught page
 * error. We deliberately do not read pixels or require GPU extensions —
 * headless Chromium's SwiftShader is enough for the scene graph to mount.
 */

let wh01Id = "";

/**
 * Seeded storage-location contract: one RACK row per rendered pallet
 * placeholder, and no FLOOR rows after the GLB → procedural migration. If the
 * seed or the scene layout drifts, this fails before any browser starts.
 */
const LOCATION_PLAN: Record<string, number> = {
  WH01: 324,
  WH02: 216,
  WH03: 288,
};

test.beforeAll(async () => {
  await prisma.$connect();

  const warehouses = await prisma.warehouse.findMany({
    where: { code: { in: Object.keys(LOCATION_PLAN) } },
    select: { id: true, code: true },
  });

  for (const [code, expectedRackCount] of Object.entries(LOCATION_PLAN)) {
    const warehouse = warehouses.find((row) => row.code === code);
    if (!warehouse) {
      throw new Error(
        `E2E fixture missing: warehouse ${code}. Seed the database before running Playwright.`,
      );
    }
    // Location ids are `${warehouseCode}/${zone}/${seq}` — the zone segment is
    // the 3D placeholder contract (`RACK`, never `FLOOR`).
    const rackCount = await prisma.storageLocation.count({
      where: {
        warehouseId: warehouse.id,
        id: { startsWith: `${code}/RACK/` },
      },
    });
    expect(rackCount, `${code} RACK location count`).toBe(expectedRackCount);
  }

  const floorRows = await prisma.storageLocation.count({
    where: { id: { contains: "/FLOOR/" } },
  });
  expect(floorRows, "FLOOR location rows").toBe(0);

  const wh01 = warehouses.find((row) => row.code === "WH01");
  if (!wh01) {
    throw new Error(
      "E2E fixture missing: warehouse WH01. Seed the database before running Playwright.",
    );
  }
  wh01Id = wh01.id;
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

/**
 * A dead WebGL context leaves the <canvas> attached — blank, with no console
 * error and no React unmount — so attachment plus a box is not proof of a
 * mount. Let the render loop run two frames, then assert the canvas still
 * holds a live (not lost) context. This is what catches a scene whose WebGL
 * context died silently (driver reset, a teardown that forced context loss on
 * the still-attached canvas), which would otherwise pass as "mounted".
 */
async function expectMountedCanvas(page: Page): Promise<void> {
  const canvas = page.locator("main canvas").first();
  await expect(canvas).toBeAttached({ timeout: 30000 });

  // `boundingBox()` waits for actionability/stability and hangs while the
  // software-WebGL renderer is busy; `clientWidth/clientHeight` read the
  // layout box immediately without blocking the renderer.
  await expect
    .poll(
      async () => {
        const { width, height } = await canvas.evaluate((element) => ({
          width: element.clientWidth,
          height: element.clientHeight,
        }));
        return Math.min(width, height);
      },
      { message: "3D canvas should have a non-zero box", timeout: 120000 },
    )
    .toBeGreaterThan(0);

  // Let the render loop (and any queued context-loss task) run before reading.
  await canvas.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );

  await expect
    .poll(
      () =>
        canvas.evaluate((element) => {
          const target = element as HTMLCanvasElement;
          const gl = target.getContext("webgl2") || target.getContext("webgl");
          return { hasGl: !!gl, lost: gl ? gl.isContextLost() : null };
        }),
      {
        message: "3D canvas should hold a live WebGL context",
        timeout: 60000,
      },
    )
    .toEqual({ hasGl: true, lost: false });
}

test.describe("3D routes", () => {
  test.setTimeout(300000);

  test("dashboard warehouse overview mounts the 3D map", async ({ page }) => {
    await loginAsAdmin(page);

    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => pageErrors.push(error));

    await page.goto("/dashboard");

    await expect(page.getByText(/warehouse overview/i).first()).toBeVisible({
      timeout: 30000,
    });
    await expectMountedCanvas(page);

    // Legend proves the Dashboard-specific 3D chrome rendered, not a stall.
    await expect(
      page.getByText(/left click — open detail/i).first(),
    ).toBeVisible({ timeout: 20000 });

    // ── Hover / drag / click affordances on the middle shed ──
    const canvas = page.locator("main canvas").first();
    // The overview card sits below the fold; pointer coordinates are viewport-based.
    await canvas.scrollIntoViewIfNeeded();
    const box = await canvas.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    });
    const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

    // The scene mounts behind Suspense (Environment HDR). Re-nudge the pointer
    // so a move that lands before mount is not lost, then assert the hover UI.
    const tooltip = page.getByTestId("warehouse-hover-tooltip");
    await expect
      .poll(
        async () => {
          await page.mouse.move(center.x - 3, center.y);
          await page.mouse.move(center.x, center.y);
          return tooltip.count();
        },
        { timeout: 60000, intervals: [200, 400, 800] },
      )
      .toBeGreaterThan(0);
    await expect(tooltip).toBeVisible({ timeout: 30000 });
    await expect(tooltip).toContainText(/left click — open detail/i);
    // Wait for the DB-backed name; the placeholder fallback would navigate to a
    // non-ULID id. A real warehouse row proves the scene is data-wired.
    await expect
      .poll(async () => (await tooltip.textContent()) ?? "", {
        timeout: 20000,
      })
      .not.toMatch(/WAREHOUSE 0\d/i);

    // Pointer cursor while hovering a mapped shed.
    await expect
      .poll(() => canvas.evaluate((el) => getComputedStyle(el).cursor), {
        timeout: 15000,
      })
      .toBe("pointer");

    // A left-drag ending over a shed orbits; it must not open a detail page.
    // Orbit controls follow the pointer, so leaving and coming back returns
    // the same shed under the cursor. Release a few pixels off the press
    // point: R3F's click delta is the down→up displacement (not path length),
    // so delta stays > 4 while the release ray still hits the middle shed.
    await page.mouse.move(center.x, center.y);
    await page.mouse.down();
    await page.mouse.move(center.x + 120, center.y, { steps: 12 });
    await page.mouse.move(center.x, center.y, { steps: 12 });
    await page.mouse.move(center.x + 6, center.y, { steps: 2 });
    // The tooltip only mounts for a hovered, DB-mapped shed, so this proves
    // the release point is over a clickable shed and not empty ground —
    // otherwise the test could pass without the drag guard doing anything.
    await expect(tooltip).toBeVisible({ timeout: 30000 });
    await page.mouse.up();
    await expect(page).toHaveURL(/\/dashboard(\?|$)/);
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/\/dashboard(\?|$)/);

    // Reload so the orbit does not move the shed off centre, then a plain
    // click (no drag) still opens the warehouse detail.
    await page.goto("/dashboard");
    await expect(page.getByText(/warehouse overview/i).first()).toBeVisible({
      timeout: 30000,
    });
    await expectMountedCanvas(page);

    const freshCanvas = page.locator("main canvas").first();
    await freshCanvas.scrollIntoViewIfNeeded();
    const freshBox = await freshCanvas.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    });
    const freshCenter = {
      x: freshBox.x + freshBox.width / 2,
      y: freshBox.y + freshBox.height / 2,
    };
    await expect
      .poll(
        async () => {
          await page.mouse.move(freshCenter.x - 3, freshCenter.y);
          await page.mouse.move(freshCenter.x, freshCenter.y);
          return tooltip.count();
        },
        { timeout: 60000, intervals: [200, 400, 800] },
      )
      .toBeGreaterThan(0);
    await expect(tooltip).toContainText(/left click — open detail/i, {
      timeout: 30000,
    });
    await expect
      .poll(async () => (await tooltip.textContent()) ?? "", {
        timeout: 20000,
      })
      .not.toMatch(/WAREHOUSE 0\d/i);
    await page.mouse.click(freshCenter.x, freshCenter.y);
    await expect(page).toHaveURL(/\/warehouse\/[0-9A-Za-z]{26}$/, {
      timeout: 20000,
    });

    await page.goBack();
    await expect(page).toHaveURL(/\/dashboard(\?|$)/);

    await page.waitForTimeout(500);
    expect(pageErrors.map((error) => error.message)).toEqual([]);
  });

  test("warehouse layout mounts the scene and opens putaway/dispatch panels", async ({
    page,
  }) => {
    await loginAsAdmin(page);

    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => pageErrors.push(error));

    await page.goto(`/warehouse/${wh01Id}/layout`);

    await expect(
      page
        .getByRole("heading", { level: 1, name: /raw material hub/i })
        .first(),
    ).toBeVisible({ timeout: 30000 });
    await expectMountedCanvas(page);

    // Every seeded RACK location must resolve to a pallet placeholder. The
    // banner is the exact symptom of the old GLB placeholder mismatch.
    await expect(page.getByText(/lokasi not mapped/i)).toHaveCount(0);

    await expect(
      page.getByRole("button", { name: /aging mode/i }).first(),
    ).toBeVisible({ timeout: 20000 });

    // Putaway panel. `force` + `noWaitAfter` keep the click out of Playwright's
    // actionability/navigation pipeline: on software WebGL the scene's resize
    // frame can block the renderer long enough to time out those round-trips,
    // even though the button click itself lands. The panel assertions below
    // still prove the click's effect.
    await page
      .getByRole("button", { name: /^putaway$/i })
      .first()
      .click({ force: true, noWaitAfter: true });
    await expect(
      page.locator('[data-ai-context*="putaway-panel"]').first(),
    ).toBeAttached({ timeout: 20000 });
    await expect(
      page.getByText(/putaway inbound transaction/i).first(),
    ).toBeVisible({ timeout: 20000 });

    // Dispatch panel (same page, switches the side panel)
    await page
      .getByRole("button", { name: /^dispatch$/i })
      .first()
      .click({ force: true, noWaitAfter: true });
    await expect(
      page.locator('[data-ai-context*="dispatch-panel"]').first(),
    ).toBeAttached({ timeout: 20000 });
    await expect(page.getByText(/dispatch outbound/i).first()).toBeVisible({
      timeout: 20000,
    });

    // Opening a panel must not tear down the canvas.
    await expectMountedCanvas(page);

    await page.waitForTimeout(500);
    expect(pageErrors.map((error) => error.message)).toEqual([]);
  });
});
