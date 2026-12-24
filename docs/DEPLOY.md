# Deploying

The site is static files on Vercel. It needs no server code, no environment variables and no secrets. The settings live in `vercel.json`, so there is nothing to configure in the dashboard. Only the lead deploys.

## Release

Release only a commit that passed CI. Once per checkout, run `npx vercel login`, then `npx vercel link` and pick the existing project. The login is stored in your user profile and the project IDs in `.vercel/`, which git ignores.

```sh
npx vercel deploy --dry     # lists what would be uploaded, see .vercelignore
npx vercel deploy           # preview
npx vercel deploy --prod    # live
```

Vercel builds from the uploaded sources. A local `build/` is never uploaded.

**Going back:** `npx vercel ls` lists the deployments, `npx vercel rollback <url>` restores one. The Hobby plan only allows the production deployment before the current one. After a rollback, new production deployments do not reach the live address until you run `npx vercel promote <url>`.

## After a release

```sh
CSP_URL=https://steady-state-topaz.vercel.app npx playwright test tests/e2e/csp.spec.ts
```

Run it from the released commit, because the list of pages comes from the local build. It checks the live site: the policy on every page, navigation, themes, languages, playback and the header values. It cannot reach previews that ask for a Vercel login.

Then press Begin on a real iPhone and lock the screen. The sound has to go on, and no automated test covers that.

## Security headers

| Rule                                                        | Where                                           | Why there                                               |
| ----------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------- |
| What a page may load and run (Content Security Policy)      | `svelte.config.js`, a `<meta>` tag in each page | It lists script hashes, which differ per page and build |
| `frame-ancestors 'none'`: no other site may embed the pages | `vercel.json`, a header                         | Browsers ignore it in a `<meta>` tag                    |
| Caching, `nosniff`, `Referrer-Policy`, `Permissions-Policy` | `vercel.json`, headers                          | Most of them only exist as headers                      |

Browsers enforce both policies at once, so do not repeat directives in the header. A `script-src` there would block every inline script it has no hash for.

The policy blocks every other origin and any inline code without a hash. For changes to the site this means:

- **Styles:** no `style="…"` and no `style:` directive. Both become a blocked attribute in the prerendered page. Set the value from code, as `src/lib/ui/Slider.svelte` does.
- **Scripts:** a plain `<script>` in `src/app.html` is hashed automatically. Restart `npm run dev` after editing it.
- **Browser features** such as the clipboard or fullscreen are off until `Permissions-Policy` allows them.

`npm run preview` ignores `vercel.json`. This serves the build with its real headers, redirects and 404 page:

```sh
node --experimental-strip-types scripts/serve-build.ts 4173
```

## Expected oddities

- The Vercel toolbar on previews is blocked by the policy and logs errors in the console. By default the live site does not have it.
- Vercel sends the one-year cache header for `/_app/immutable/` with 404s too. If a tab from an older release asks for a file that is gone, that browser remembers the miss, even if a rollback brings the file back. Clearing the site data fixes it.
