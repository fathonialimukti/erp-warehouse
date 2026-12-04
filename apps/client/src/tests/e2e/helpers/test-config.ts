import { join } from "node:path";
import { tmpdir } from "node:os";

/** Demo admin the seeder creates — used by the anonymous UI login tests. */
export const ADMIN_EMAIL = "admin@aetherglo.com";
export const ADMIN_PASSWORD = "password";

/** API origin used by the one-time storage-state login. */
export const API_BASE_URL =
  process.env.VITE_TRPC_URL || "http://localhost:10012";

export interface E2EAdminAccount {
  email: string;
  name: string;
  storageState: string;
}

/**
 * Two System Admin identities, one per Playwright project.
 *
 * The server's general rate limiter is a per-user token bucket (600 / 15 min).
 * One shared admin for ~200 page loads saturates it, so requests queue for up
 * to 10s and tests intermittently miss their anchors. Splitting the suite
 * across two users keeps each bucket well below capacity without disabling or
 * raising the limiter. Files live outside the repo because Playwright wipes
 * `test-results/` at the start of a run (and a concurrent local run must not
 * delete the session out from under the workers).
 */
export const E2E_ADMIN_ACCOUNTS: E2EAdminAccount[] = [
  {
    email: "e2e-admin-matrix@aetherglo.com",
    name: "E2E Matrix Admin",
    storageState: join(tmpdir(), "wms-e2e-admin-matrix.json"),
  },
  {
    email: "e2e-admin-app@aetherglo.com",
    name: "E2E App Admin",
    storageState: join(tmpdir(), "wms-e2e-admin-app.json"),
  },
];
