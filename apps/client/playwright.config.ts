import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { defineConfig } from "@playwright/test";
import { devices } from "@playwright/test";

import { E2E_ADMIN_ACCOUNTS } from "./src/tests/e2e/helpers/test-config.ts";

/**
 * Playwright is normally launched from `apps/client`. The E2E global
 * setup/teardown import the server's Prisma singleton, which reads
 * `DATABASE_URL` at module load time — before any test code runs. Load the
 * server's env file here so `bun run test:e2e` works from a clean shell
 * without exporting the variable first. CI provides the env directly.
 */
const serverEnvPath = fileURLToPath(new URL("../server/.env", import.meta.url));
if (!process.env.DATABASE_URL && existsSync(serverEnvPath)) {
  process.loadEnvFile(serverEnvPath);
}

export default defineConfig({
  testDir: "./src/tests/e2e",
  // Must stay at or above `use.actionTimeout` (45 s): otherwise a slow
  // software-WebGL action exhausts the shorter test clock first, and the
  // action budget never gets used. The 3D suite overrides this to 120 s.
  timeout: 45000,
  retries: process.env.CI ? 2 : 0,
  fullyParallel: true,
  // Two workers, everywhere. CI runners are 2-core boxes driving software
  // WebGL (SwiftShader): extra workers starve the GPU process and produce
  // non-deterministic 3D mount timeouts. Local runs keep the same setting so
  // a green local run means a green CI run.
  maxWorkers: 2,
  forbidOnly: process.env.CI ? true : false,

  use: {
    baseURL: process.env.BASE_URL || "http://localhost:10011",
    headless: true,
    viewport: { width: 1440, height: 900 },
    // Software-WebGL pages can block the renderer for seconds at a time; a
    // 20 s action budget turns that into flaky clicks/bounding boxes.
    actionTimeout: 45000,
    // Software-WebGL runners cannot sustain a continuous 3D frame loop and
    // answer Playwright's actionability checks at the same time. Reduced
    // motion switches the heavy scenes to on-demand rendering (it is also a
    // real accessibility preference), keeping every interaction responsive.
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
    trace: process.env.CI ? "on-first-retry" : "off",
  },

  projects: [
    // Creates the two E2E admin users and persists one session per project.
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
    },
    // The route matrix is the largest single block, so it gets its own user
    // and its own per-user rate-limit bucket.
    {
      name: "matrix",
      testMatch: /all-modules\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        storageState: E2E_ADMIN_ACCOUNTS[0]!.storageState,
      },
      dependencies: ["setup"],
    },
    // Everything else shares the second admin identity.
    {
      name: "app",
      testIgnore: [
        /all-modules\.spec\.ts/,
        /three-d\.spec\.ts/,
        /auth\.spec\.ts/,
        /auth\.setup\.ts/,
      ],
      use: {
        ...devices["Desktop Chrome"],
        storageState: E2E_ADMIN_ACCOUNTS[1]!.storageState,
      },
      dependencies: ["setup"],
    },
    // The landing/login specs mount their own 3D hero; run them only after
    // the route matrix and app suites have released the machine.
    {
      name: "auth",
      testMatch: /auth\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        storageState: { cookies: [], origins: [] },
      },
      dependencies: ["setup", "matrix", "app"],
    },
    // 3D specs run last, after every other project. Software WebGL turns a
    // second live scene into CPU contention; giving the 3D pages the machine
    // to themselves is what makes them deterministic on a 2-core runner. The
    // file's two tests also run serially.
    {
      name: "three-d",
      testMatch: /three-d\.spec\.ts/,
      fullyParallel: false,
      use: {
        ...devices["Desktop Chrome"],
        storageState: E2E_ADMIN_ACCOUNTS[0]!.storageState,
      },
      dependencies: ["setup", "matrix", "app", "auth"],
    },
  ],

  // Both halves of the stack. The API must be healthy before the client's
  // auth bootstrap can resolve, so Playwright starts it first.
  webServer: [
    {
      // CI already starts and health-checks the API in `.github/workflows/e2e.yml`
      // ("Start API"), so the runner always reuses that process. Spawning a
      // second `bun run dev` would fail on the taken port.
      command: "bun run dev",
      cwd: "../server",
      url: "http://localhost:10012/health",
      reuseExistingServer: true,
      timeout: 120000,
    },
    {
      command: process.env.CI
        ? "bun run build && bun run preview --host 0.0.0.0 --port 10011"
        : "bun run dev",
      cwd: ".",
      url: "http://localhost:10011",
      reuseExistingServer: !process.env.CI,
      timeout: 120000,
      env: {
        VITE_TRPC_URL: process.env.VITE_TRPC_URL || "http://localhost:10012",
      },
    },
  ],

  globalSetup: "./src/tests/e2e/global-setup.ts",
  globalTeardown: "./src/tests/e2e/global-teardown.ts",

  reporter: [
    ["list"],
    ["html", { outputFolder: "./blob-report", open: "never" }],
    ["junit", { outputFile: "./test-results/junit.xml" }],
  ],
});
