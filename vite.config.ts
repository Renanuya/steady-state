import { sveltekit } from '@sveltejs/kit/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const audio = 'src/lib/audio/**/*.test.ts';

export default defineConfig({
  plugins: [sveltekit()],
  build: {
    rollupOptions: {
      output: {
        // Every page needs both groups, and one file compresses better than many.
        manualChunks: (id) => {
          if (/\/node_modules\/(?:svelte|@sveltejs|esm-env|clsx|devalue)\//.test(id)) {
            return 'framework';
          }
          if (
            /\/src\/(?:content\/sessions|lib\/i18n\/(?:index|en\/core)|lib\/ui\/Button)\./.test(id)
          ) {
            return 'shared';
          }
          return undefined;
        }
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
