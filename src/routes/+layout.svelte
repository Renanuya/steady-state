<script lang="ts">
  import '../styles/tokens.css';
  import '../styles/tokens.local.css';
  import '../styles/base.css';
  import regular from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2?url';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { sessions } from '$content/sessions';
  import { t } from '$lib/i18n';
  import IndexRow from '$lib/ui/IndexRow.svelte';
  import Rule from '$lib/ui/Rule.svelte';
  import Shortcuts from '$lib/ui/Shortcuts.svelte';
  import ThemeToggle from '$lib/ui/ThemeToggle.svelte';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();
  let selected = $derived(
    page.route.id === '/' || page.route.id === '/dev/ui'
      ? sessions[0]
      : sessions.find(({ slug }) => slug === page.params.slug)
  );

  const navigation = [
    ['/science/', 'nav.science'],
    ['/safety/', 'nav.safety'],
    ['/about/', 'nav.about'],
    ['/contribute/', 'nav.source']
  ] as const;
</script>

<svelte:head>
  <link rel="preload" href={regular} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<a tabindex="0" class="skip-link" href="#main">{t('nav.skip')}</a>
<div class="shell" data-band={selected?.band}>
  <header>
    <a tabindex="0" class="brand" href={resolve('/')}>
      {t('site.name')}<span aria-hidden="true">{t('site.cursor')}</span>
    </a>
    <div class="controls">
      <ThemeToggle />
      <Shortcuts />
    </div>
  </header>
  <Rule />

  <div class="workspace">
    <main id="main" tabindex="-1">
      {@render children()}
    </main>

    <div class="rail">
      <nav aria-labelledby="sessions">
        <h2 id="sessions">{t('nav.sessions')}</h2>
        <ol>
          {#each sessions as session (session.slug)}
            <li><IndexRow {session} current={session === selected} /></li>
          {/each}
        </ol>
      </nav>

      <footer>
        <nav aria-label={t('nav.site')}>
          {#each navigation as [path, label], i (path)}
            {#if i > 0}<span aria-hidden="true">{t('separator')}</span>{/if}
            <a
              tabindex="0"
              href={resolve(path)}
              aria-current={page.url.pathname === path ? 'page' : undefined}
            >
              {t(label)}
            </a>
          {/each}
        </nav>
      </footer>
    </div>
  </div>
</div>

<style>
  .shell {
    max-inline-size: var(--page-max);
    margin-inline: auto;
    padding-inline: var(--x-1);
  }

  header,
  .controls,
  footer nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--x-1);
  }

  header {
    justify-content: space-between;
    padding-block: var(--s-1);
  }

  .brand,
  footer a {
    display: inline-flex;
    align-items: center;
    min-block-size: var(--target-size);
    min-inline-size: var(--target-size);
  }

  .brand {
    font-size: var(--fs-rail);
    font-weight: var(--fw-medium);
    text-decoration: none;
  }

  .brand span {
    color: var(--c-accent);
    animation: cursor var(--cursor-period) steps(1, end) infinite;
  }

  @keyframes cursor {
    50% {
      opacity: 0;
    }
  }

  .brand:hover,
  .brand:focus-visible {
    text-decoration: underline;
  }

  main,
  .rail {
    padding-block: var(--s-2);
  }

  .rail {
    border-block-start: var(--hairline) solid var(--c-faint);
  }

  h2 {
    color: var(--c-dim);
    text-transform: uppercase;
    margin-block-end: var(--s-1);
  }

  ol {
    padding: 0;
    list-style: none;
    container-type: inline-size;
  }

  footer {
    color: var(--c-dim);
    margin-block-start: var(--s-2);
    padding-block-start: var(--s-1);
    border-block-start: var(--hairline) solid var(--c-faint);
  }

  footer a[aria-current] {
    color: var(--c-accent);
    font-weight: var(--fw-medium);
  }

  @media (width < 64rem) {
    .shell:has(:global([data-transport])) {
      padding-block-end: calc(var(--transport-height) + var(--s-2) + env(safe-area-inset-bottom));
    }
  }

  @media (64rem <= width < 70rem) {
    .workspace main {
      padding-inline-start: var(--x-2);
    }
  }

  @media (min-width: 64rem) and (max-height: 50rem) {
    header {
      padding-block: 0;
      min-block-size: var(--s-3);
    }
  }

  @media (min-width: 64rem) {
    .shell {
      display: grid;
      grid-template-rows: auto auto minmax(0, 1fr);
      block-size: 100dvh;
      padding-inline: var(--x-2);
    }

    .controls {
      column-gap: var(--x-2);
    }

    .workspace {
      display: grid;
      grid-template-columns: min(var(--rail), 50%) minmax(0, 1fr);
      grid-template-areas: 'rail stage';
      grid-template-rows: minmax(0, 1fr);
    }

    main,
    .rail {
      overflow-y: auto;
      padding-block: var(--s-1);
      scroll-padding-block: var(--s-1);
    }

    main {
      grid-area: stage;
      margin-inline-end: calc(-1 * var(--x-1));
      padding-inline: var(--x-3) var(--x-1);
    }

    .rail {
      grid-area: rail;
      margin-inline-start: calc(-1 * var(--x-1));
      padding-inline: var(--x-1) var(--x-2);
      border-block-start: 0;
      border-inline-end: var(--hairline) solid var(--c-faint);
    }
  }
</style>
