import { defineConfig } from '@playwright/test';

// E2E_PORT lets several checkouts (git worktrees) run e2e in parallel.
const port = Number(process.env.E2E_PORT ?? 4173);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // A worker would serve saved files to later pages. offline.spec.ts turns it on for itself.
  use: { baseURL, serviceWorkers: 'block' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } }
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${port} --strictPort`,
    url: baseURL,
    // Several local runs may share one preview server. CI always builds its own.
    reuseExistingServer: !process.env.CI,
    timeout: 120_000
  }
});
