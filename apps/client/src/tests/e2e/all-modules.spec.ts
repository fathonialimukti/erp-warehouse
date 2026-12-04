import { test, expect, type Page } from "@playwright/test";

import { prisma } from "../../../../server/src/lib/prisma.js";
import { loginAsAdmin } from "./helpers/auth";

/**
 * Authenticated route matrix — every route registered under the protected
 * `PrivateLayout` in `src/routes.tsx`.
 *
 * Dynamic detail/edit routes are resolved from the seeded database in
 * `beforeAll` (the global setup already imports the same server Prisma
 * singleton), so the suite is data-independent as long as `db:seed` has run.
 * The matrix asserts, per route:
 *
 *   - `<main>` from PrivateLayout is mounted
 *   - the page's own anchor is attached (h1 / form / table / known copy)
 *   - neither the in-app 404 nor a route error boundary rendered
 *   - no uncaught `pageerror` occurred while the route mounted
 *
 * Expected app bugs are marked with `test.fail()` and documented inline so a
 * fix flips them into "unexpected pass" instead of silently staying skipped.
 */

interface Ids {
  warehouse: string;
  user: string;
  role: string;
  activityLog: string;
  product: string;
  sku: string;
  pallet: string;
  supplier: string;
  knowledge: string;
  stockCount: string;
  purchaseOrder: string;
  receiving: string;
  found: string;
  rma: string;
  wipCompletion: string;
  shipment: string;
  disposal: string;
  loss: string;
  returnToSupplier: string;
  wipIssue: string;
  transfer: string;
}

const ids = {} as Ids;

const must = (label: string, row: { id: string } | null): { id: string } => {
  if (!row) {
    throw new Error(
      `E2E fixture missing: ${label}. Seed the database before running Playwright.`,
    );
  }
  return row;
};

test.beforeAll(async () => {
  await prisma.$connect();

  const [
    warehouse,
    user,
    role,
    activityLog,
    product,
    sku,
    pallet,
    supplier,
    knowledge,
    stockCount,
    purchaseOrder,
    receiving,
    found,
    rma,
    wipCompletion,
    shipment,
    disposal,
    loss,
    returnToSupplier,
    wipIssue,
    transfer,
  ] = await Promise.all([
    prisma.warehouse.findFirst({
      where: { code: "WH01" },
      select: { id: true },
    }),
    prisma.user.findUnique({
      where: { email: "admin@aetherglo.com" },
      select: { id: true },
    }),
    prisma.role.findUnique({
      where: { name: "System Admin" },
      select: { id: true },
    }),
    prisma.activityLog.findFirst({
      orderBy: { createdAt: "desc" },
      select: { id: true },
    }),
    prisma.sku.findFirst({
      where: { type: "FINISHED_GOOD" },
      select: { id: true },
    }),
    prisma.sku.findFirst({ select: { id: true } }),
    prisma.pallet.findFirst({ select: { id: true } }),
    prisma.supplier.findFirst({ select: { id: true } }),
    prisma.knowledgeDocument.findFirst({ select: { id: true } }),
    prisma.stockCount.findFirst({ select: { id: true } }),
    prisma.purchaseOrder.findFirst({ select: { id: true } }),
    prisma.receivingTransaction.findFirst({ select: { id: true } }),
    prisma.foundTransaction.findFirst({ select: { id: true } }),
    prisma.rmaReceipt.findFirst({ select: { id: true } }),
    prisma.wipCompletion.findFirst({ select: { id: true } }),
    prisma.shipment.findFirst({ select: { id: true } }),
    prisma.disposal.findFirst({ select: { id: true } }),
    prisma.lossTransaction.findFirst({ select: { id: true } }),
    prisma.returnToSupplier.findFirst({ select: { id: true } }),
    prisma.wipIssue.findFirst({ select: { id: true } }),
    prisma.subinventoryTransfer.findFirst({ select: { id: true } }),
  ]);

  ids.warehouse = must("warehouse WH01", warehouse).id;
  ids.user = must("admin user", user).id;
  ids.role = must("System Admin role", role).id;
  ids.activityLog = must("activity log", activityLog).id;
  ids.product = must("finished-good product", product).id;
  ids.sku = must("sku", sku).id;
  ids.pallet = must("pallet", pallet).id;
  ids.supplier = must("supplier", supplier).id;
  ids.knowledge = must("knowledge document", knowledge).id;
  ids.stockCount = must("stock count", stockCount).id;
  ids.purchaseOrder = must("purchase order", purchaseOrder).id;
  ids.receiving = must("receiving transaction", receiving).id;
  ids.found = must("found transaction", found).id;
  ids.rma = must("RMA receipt", rma).id;
  ids.wipCompletion = must("WIP completion", wipCompletion).id;
  ids.shipment = must("shipment", shipment).id;
  ids.disposal = must("disposal", disposal).id;
  ids.loss = must("loss transaction", loss).id;
  ids.returnToSupplier = must("return-to-supplier", returnToSupplier).id;
  ids.wipIssue = must("WIP issue", wipIssue).id;
  ids.transfer = must("subinventory transfer", transfer).id;
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

type Expectation =
  | { kind: "heading" }
  | { kind: "form" }
  | { kind: "table" }
  | { kind: "text"; text: RegExp };

interface RouteCase {
  name: string;
  path: (fixtures: Ids) => string;
  expect: Expectation;
  /** Documented app bug that currently makes the assertion above fail. */
  knownAppBug?: string;
}

const AUTH_ROUTES: RouteCase[] = [
  // ── Overview ──
  { name: "dashboard", path: () => "/dashboard", expect: { kind: "heading" } },

  // ── Administration ──
  { name: "users index", path: () => "/users", expect: { kind: "table" } },
  { name: "user create", path: () => "/users/new", expect: { kind: "form" } },
  {
    name: "user detail",
    path: (i) => `/users/${i.user}`,
    expect: { kind: "heading" },
  },
  {
    name: "user edit",
    path: (i) => `/users/${i.user}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "roles index",
    path: () => "/access-control/roles",
    expect: { kind: "table" },
  },
  {
    name: "role create",
    path: () => "/access-control/roles/new",
    expect: { kind: "form" },
  },
  {
    name: "role edit",
    path: (i) => `/access-control/roles/${i.role}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "activity logs index",
    path: () => "/activity-logs",
    expect: { kind: "table" },
  },
  {
    name: "activity log detail",
    path: (i) => `/activity-logs/${i.activityLog}`,
    expect: { kind: "heading" },
  },

  // ── Warehouses ──
  {
    name: "warehouse index",
    path: () => "/warehouse",
    expect: { kind: "heading" },
  },
  {
    name: "warehouse create",
    path: () => "/warehouse/new",
    expect: { kind: "form" },
  },
  {
    name: "warehouse detail",
    path: (i) => `/warehouse/${i.warehouse}`,
    expect: { kind: "heading" },
  },
  {
    name: "warehouse edit",
    path: (i) => `/warehouse/${i.warehouse}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "warehouse 3D layout",
    path: (i) => `/warehouse/${i.warehouse}/layout`,
    expect: { kind: "heading" },
  },

  // ── Master data ──
  {
    name: "sku index",
    path: () => "/skus",
    expect: { kind: "heading" },
  },
  {
    name: "sku detail",
    path: (i) => `/skus/${i.sku}`,
    expect: { kind: "heading" },
  },
  {
    name: "supplier index",
    path: () => "/suppliers",
    expect: { kind: "heading" },
  },
  {
    name: "supplier create",
    path: () => "/suppliers/new",
    expect: { kind: "form" },
  },
  {
    name: "supplier detail",
    path: (i) => `/suppliers/${i.supplier}`,
    expect: { kind: "heading" },
  },
  {
    name: "supplier edit",
    path: (i) => `/suppliers/${i.supplier}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "product index",
    path: () => "/products",
    expect: { kind: "heading" },
  },
  {
    name: "product create",
    path: () => "/products/new",
    expect: { kind: "form" },
  },
  {
    name: "product detail",
    path: (i) => `/products/${i.product}`,
    expect: { kind: "heading" },
  },
  {
    name: "product edit",
    path: (i) => `/products/${i.product}/edit`,
    expect: { kind: "form" },
  },

  // ── Notifications / inbound ──
  {
    name: "notifications",
    path: () => "/notifications",
    expect: { kind: "table" },
  },
  {
    name: "inbound transaction hub",
    path: () => "/inbound-transaction",
    expect: { kind: "heading" },
  },
  {
    name: "receiving create",
    path: () => "/inbound-transaction/receiving/new",
    expect: { kind: "form" },
  },
  {
    name: "receiving detail",
    path: (i) => `/inbound-transaction/receiving/${i.receiving}`,
    expect: { kind: "heading" },
  },
  {
    name: "receiving edit",
    path: (i) => `/inbound-transaction/receiving/${i.receiving}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "found create",
    path: () => "/inbound-transaction/found/new",
    expect: { kind: "form" },
  },
  {
    name: "found detail",
    path: (i) => `/inbound-transaction/found/${i.found}`,
    expect: { kind: "heading" },
  },
  {
    name: "found edit",
    path: (i) => `/inbound-transaction/found/${i.found}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "rma receipt create",
    path: () => "/inbound-transaction/rma-receipt/new",
    expect: { kind: "form" },
  },
  {
    name: "rma receipt detail",
    path: (i) => `/inbound-transaction/rma-receipt/${i.rma}`,
    expect: { kind: "heading" },
  },
  {
    name: "rma receipt edit",
    path: (i) => `/inbound-transaction/rma-receipt/${i.rma}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "wip completion create",
    path: () => "/inbound-transaction/wip-completion/new",
    expect: { kind: "form" },
  },
  {
    name: "wip completion detail",
    path: (i) => `/inbound-transaction/wip-completion/${i.wipCompletion}`,
    expect: { kind: "heading" },
  },
  {
    name: "wip completion edit",
    path: (i) => `/inbound-transaction/wip-completion/${i.wipCompletion}/edit`,
    expect: { kind: "form" },
  },

  // ── Outbound ──
  {
    name: "outbound transaction hub",
    path: () => "/outbound-transaction",
    expect: { kind: "heading" },
  },
  {
    name: "shipment create",
    path: () => "/outbound-transaction/shipment/new",
    expect: { kind: "form" },
  },
  {
    name: "shipment detail",
    path: (i) => `/outbound-transaction/shipment/${i.shipment}`,
    expect: { kind: "heading" },
  },
  {
    name: "shipment edit",
    path: (i) => `/outbound-transaction/shipment/${i.shipment}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "disposal create",
    path: () => "/outbound-transaction/disposal/new",
    expect: { kind: "form" },
  },
  {
    name: "disposal detail",
    path: (i) => `/outbound-transaction/disposal/${i.disposal}`,
    expect: { kind: "heading" },
  },
  {
    name: "disposal edit",
    path: (i) => `/outbound-transaction/disposal/${i.disposal}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "loss create",
    path: () => "/outbound-transaction/loss/new",
    expect: { kind: "form" },
  },
  {
    name: "loss detail",
    path: (i) => `/outbound-transaction/loss/${i.loss}`,
    expect: { kind: "heading" },
    knownAppBug:
      "apps/client/src/pages/outbound-transaction/loss/LossTransactionDetailPage.tsx:197 — detail.dispatchStatus is undefined (LossTransaction has no dispatchStatus field), so every loss detail crashes before rendering a heading.",
  },
  {
    name: "loss edit",
    path: (i) => `/outbound-transaction/loss/${i.loss}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "return to supplier create",
    path: () => "/outbound-transaction/return-to-supplier/new",
    expect: { kind: "form" },
  },
  {
    name: "return to supplier detail",
    path: (i) =>
      `/outbound-transaction/return-to-supplier/${i.returnToSupplier}`,
    expect: { kind: "heading" },
  },
  {
    name: "return to supplier edit",
    path: (i) =>
      `/outbound-transaction/return-to-supplier/${i.returnToSupplier}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "wip issue create",
    path: () => "/outbound-transaction/wip-issue/new",
    expect: { kind: "form" },
  },
  {
    name: "wip issue detail",
    path: (i) => `/outbound-transaction/wip-issue/${i.wipIssue}`,
    expect: { kind: "heading" },
  },
  {
    name: "wip issue edit",
    path: (i) => `/outbound-transaction/wip-issue/${i.wipIssue}/edit`,
    expect: { kind: "form" },
  },

  // ── Inventory ──
  {
    name: "stock movement",
    path: () => "/stock-movement",
    expect: { kind: "heading" },
  },
  {
    name: "subinventory transfer index",
    path: () => "/subinventory-transfer",
    expect: { kind: "table" },
  },
  {
    name: "subinventory transfer create",
    path: () => "/subinventory-transfer/new",
    expect: { kind: "form" },
  },
  {
    name: "subinventory transfer detail",
    path: (i) => `/subinventory-transfer/${i.transfer}`,
    expect: { kind: "heading" },
  },
  {
    name: "subinventory transfer edit",
    path: (i) => `/subinventory-transfer/${i.transfer}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "pallets index",
    path: () => "/pallets",
    expect: { kind: "heading" },
  },
  {
    name: "pallet detail",
    path: (i) => `/pallets/${i.pallet}`,
    expect: { kind: "heading" },
  },

  // ── Reports ──
  {
    name: "reports index",
    path: () => "/reports",
    expect: { kind: "heading" },
  },
  {
    name: "monthly stock movement",
    path: () => "/reports/monthly-stock-movement",
    expect: { kind: "heading" },
  },
  {
    name: "sku stock movement detail",
    path: (i) => `/reports/monthly-stock-movement/${i.sku}`,
    expect: { kind: "heading" },
  },
  {
    name: "inventory balance",
    path: () => "/reports/inventory-balance",
    expect: { kind: "heading" },
  },
  {
    name: "reports charts",
    path: () => "/reports/charts",
    expect: { kind: "heading" },
  },
  {
    name: "expiry report",
    path: () => "/reports/expiry",
    expect: { kind: "heading" },
  },
  {
    name: "inventory aging",
    path: () => "/inventory-aging",
    expect: { kind: "heading" },
  },

  // ── Knowledge / AI ──
  {
    name: "knowledge index",
    path: () => "/knowledge",
    expect: { kind: "heading" },
  },
  {
    name: "knowledge create",
    path: () => "/knowledge/new",
    expect: { kind: "form" },
  },
  {
    name: "knowledge detail",
    path: (i) => `/knowledge/${i.knowledge}`,
    expect: { kind: "heading" },
  },
  {
    name: "knowledge edit",
    path: (i) => `/knowledge/${i.knowledge}/edit`,
    expect: { kind: "form" },
  },
  { name: "ai admin", path: () => "/ai-admin", expect: { kind: "heading" } },
  {
    name: "ai analytics",
    path: () => "/ai-analytics",
    expect: { kind: "heading" },
  },

  // ── System ──
  {
    name: "system settings",
    path: () => "/settings",
    expect: { kind: "heading" },
  },
  {
    name: "settings backup",
    path: () => "/settings/backup",
    expect: { kind: "text", text: /Backup & Restore/i },
  },
  {
    name: "system logs",
    path: () => "/logs",
    expect: { kind: "heading" },
  },
  {
    name: "reorder points",
    path: () => "/reorder",
    expect: { kind: "heading" },
  },

  // ── Cycle count / purchasing ──
  {
    name: "stock count index",
    path: () => "/stock-count",
    expect: { kind: "heading" },
  },
  {
    name: "stock count create",
    path: () => "/stock-count/new",
    expect: { kind: "form" },
  },
  {
    name: "stock count detail",
    path: (i) => `/stock-count/${i.stockCount}`,
    expect: { kind: "heading" },
    knownAppBug:
      "apps/client/src/pages/stock-count/StockCountDetailPage.tsx:99-106 — toNum() assumes Prisma Decimal ({ toNumber }) but tRPC serializes it as a string, so every seeded count detail crashes.",
  },
  {
    name: "stock count edit",
    path: (i) => `/stock-count/${i.stockCount}/edit`,
    expect: { kind: "form" },
  },
  {
    name: "purchase order index",
    path: () => "/purchase-order",
    expect: { kind: "heading" },
  },
  {
    name: "purchase order create",
    path: () => "/purchase-order/new",
    expect: { kind: "form" },
  },
  {
    name: "purchase order detail",
    path: (i) => `/purchase-order/${i.purchaseOrder}`,
    expect: { kind: "heading" },
  },
  {
    name: "purchase order edit",
    path: (i) => `/purchase-order/${i.purchaseOrder}/edit`,
    expect: { kind: "form" },
  },
];

async function assertRouteUi(
  page: Page,
  expectation: Expectation,
): Promise<void> {
  await expect(page.locator("main")).toBeAttached({ timeout: 20000 });

  switch (expectation.kind) {
    case "heading":
      // getByRole only exposes the accessible heading, so pages that keep a
      // hidden desktop/mobile duplicate do not trip the assertion.
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible(
        { timeout: 20000 },
      );
      break;
    case "form":
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible(
        { timeout: 20000 },
      );
      await expect(page.locator("main form").first()).toBeAttached({
        timeout: 20000,
      });
      break;
    case "table":
      await expect(
        page.locator('main table, main [data-slot="table"]').first(),
      ).toBeAttached({ timeout: 20000 });
      break;
    case "text":
      await expect(page.getByText(expectation.text).first()).toBeVisible({
        timeout: 20000,
      });
      break;
  }

  await expect(
    page.locator('[data-ai-context*="route-error"]'),
    "route error boundary should not render",
  ).toHaveCount(0);
  await expect(
    page.locator('[data-ai-context*="not-found"]'),
    "in-app 404 should not render for a registered route",
  ).toHaveCount(0);
}

test.describe("authenticated route matrix", () => {
  test.setTimeout(60000);

  for (const route of AUTH_ROUTES) {
    test(`${route.name} renders`, async ({ page }) => {
      if (route.knownAppBug) test.fail(true, route.knownAppBug);

      await loginAsAdmin(page);

      const pageErrors: Error[] = [];
      page.on("pageerror", (error) => pageErrors.push(error));

      await page.goto(route.path(ids));
      await assertRouteUi(page, route.expect);

      // Give lazy chunks / suspended panels a beat to settle before judging
      // the uncaught-error list. The expected anchor above already proved the
      // route mounted.
      await page.waitForTimeout(400);

      const messages = pageErrors.map((error) => error.message);
      expect(messages, `uncaught page errors on ${route.path(ids)}`).toEqual(
        [],
      );
    });
  }

  test("unknown authenticated path renders the in-app 404", async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.goto("/this-route-does-not-exist");
    await expect(page.locator('[data-ai-context*="not-found"]')).toBeVisible({
      timeout: 20000,
    });
    await expect(
      page.getByRole("heading", { name: /page not found/i }).first(),
    ).toBeVisible();
  });
});
