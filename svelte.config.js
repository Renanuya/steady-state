import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    // Explicit options opt out of adapter-static's Vercel zero-config mode, so output stays in ./build
    // and routing/headers are controlled by vercel.json (see docs/DECISIONS.md).
    adapter: adapter({ pages: 'build', assets: 'build' }),
    alias: { $content: './src/content' },
    paths: { relative: false }
  }
};

export default config;
