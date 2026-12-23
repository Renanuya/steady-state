import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

// SvelteKit hashes only the scripts it writes itself, so the pre-paint script in the template is
// hashed here. Browsers hash LF line endings whatever the checkout uses. Restart dev after editing it.
const template = readFileSync(`${import.meta.dirname}/src/app.html`, 'utf8');
const templateScripts = [
  ...template.replaceAll('\r\n', '\n').matchAll(/<script>(.*?)<\/script>/gs)
].map(
  ([, code]) =>
    /** @type {`sha256-${string}`} */ (
      `sha256-${createHash('sha256').update(code).digest('base64')}`
    )
);

// SvelteKit hides its route announcer with a style attribute, which would violate the CSP on every
// page. Set the same styles through the CSSOM instead.
/** @type {import('svelte/compiler').PreprocessorGroup} */
const announcer = {
  name: 'announcer',
  markup({ content }) {
    if (!content.includes('id="svelte-announcer"')) return;
    const code = content.replace(
      /(id="svelte-announcer"[^>]*?) style="([^"]*)"/,
      '$1 {@attach (node) => { node.style.cssText = "$2"; }}'
    );
    return { code };
  }
};

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: [vitePreprocess(), announcer],
  kit: {
    // Explicit options opt out of adapter-static's Vercel zero-config mode, so output stays in ./build
    // and routing/headers are controlled by vercel.json (see docs/DECISIONS.md).
    adapter: adapter({ pages: 'build', assets: 'build' }),
    alias: { $content: './src/content' },
    paths: { relative: false },
    // Becomes a <meta> tag in each prerendered page, because the hashes differ per page and build.
    // frame-ancestors is ignored there, so vercel.json sends it as a header (see docs/DEPLOY.md).
    csp: {
      mode: 'hash',
      directives: {
        'default-src': ['none'],
        'script-src': ['self', ...templateScripts],
        'style-src': ['self'],
        'font-src': ['self'],
        'img-src': ['self', 'data:'],
        'media-src': ['self', 'blob:'],
        'worker-src': ['self'],
        'connect-src': ['self'],
        'manifest-src': ['self'],
        'base-uri': ['none'],
        'form-action': ['none']
      }
    }
  }
};

export default config;
