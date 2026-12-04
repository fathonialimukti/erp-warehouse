import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

import {
  request as playwrightRequest,
  test as setup,
  expect,
} from "@playwright/test";

import { hashPassword } from "../../../../server/src/lib/password.js";
import { prisma } from "../../../../server/src/lib/prisma.js";
import {
  ADMIN_PASSWORD,
  API_BASE_URL,
  E2E_ADMIN_ACCOUNTS,
} from "./helpers/test-config";

/**
 * One authenticated login per Playwright project, persisted as storage state.
 *
 * Two System Admin users exist so the suite's page loads are split across two
 * per-user rate-limit buckets (the server's general bucket is per user). The
 * users are test fixtures: created/upserted here, deleted by global teardown.
 *
 * `auth.login` skips CSRF for requests without an existing session cookie
 * (see apps/server/src/middleware/csrf.ts), so a plain POST is enough.
 * Successful logins are refunded by the auth-scope limiter.
 */
setup("authenticate as admin projects", async () => {
  setup.setTimeout(60000);

  const role = await prisma.role.findUnique({
    where: { name: "System Admin" },
    select: { id: true },
  });
  if (!role) {
    throw new Error(
      "E2E fixture missing: System Admin role. Seed the database first.",
    );
  }

  const passwordHash = await hashPassword(ADMIN_PASSWORD);

  try {
    for (const account of E2E_ADMIN_ACCOUNTS) {
      await prisma.user.upsert({
        where: { email: account.email },
        create: {
          email: account.email,
          name: account.name,
          password: passwordHash,
          roleId: role.id,
          description: "Playwright E2E project admin.",
        },
        update: {
          name: account.name,
          password: passwordHash,
          roleId: role.id,
        },
      });

      mkdirSync(dirname(account.storageState), { recursive: true });

      // A fresh context per account: reusing one after login leaves the
      // access_token cookie in place, which makes the second login a
      // cookie-bearing mutation and therefore CSRF-checked.
      const api = await playwrightRequest.newContext();
      try {
        const response = await api.post(`${API_BASE_URL}/trpc/auth.login`, {
          data: { email: account.email, password: ADMIN_PASSWORD },
        });
        const body = await response.text();
        expect(
          response.ok(),
          `auth.login failed for ${account.email}: ${response.status()} ${body}`,
        ).toBe(true);

        await api.storageState({ path: account.storageState });
      } finally {
        await api.dispose();
      }
    }
  } finally {
    await prisma.$disconnect();
  }
});
