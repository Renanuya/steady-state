import { sveltekit } from '@sveltejs/kit/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const audio = 'src/lib/audio/**/*.test.ts';

export default defineConfig({
  plugins: [sveltekit()],
  build: {
    rollupOptions: {
      output: {
        // Every page needs Svelte and SvelteKit, and one file compresses better than many.
        manualChunks: (id) =>
          /\/node_modules\/(?:svelte|@sveltejs|esm-env|clsx|devalue)\//.test(id)
            ? 'framework'
            : undefined
      }
    }
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['*.test.ts', 'scripts/*.test.ts', 'src/**/*.test.ts'],
          exclude: [audio]
        }
      },
      {
        extends: true,
        test: {
          name: 'audio',
          include: [audio],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright(),
            instances: [{ browser: 'chromium' }, { browser: 'webkit' }]
          }
        }
      }
    ]
  }
});
