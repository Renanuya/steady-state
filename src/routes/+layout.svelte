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
    page.route.id === '/' ? sessions[0] : sessions.find(({ slug }) => slug === page.params.slug)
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
    <a tabindex="0" class="brand" href={resolve('/')}>{t('site.name')}</a>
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
    font-weight: var(--fw-medium);
    text-decoration: none;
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
  }

  ol {
    padding: 0;
    list-style: none;
  }

  footer {
    color: var(--c-dim);
    margin-block-start: var(--s-2);
  }

  footer a[aria-current] {
    color: var(--c-accent);
    font-weight: var(--fw-medium);
  }

  @media (width < 64rem) {
    .controls {
      font-size: var(--fs-small);
    }
  }

  @media (min-width: 64rem) {
    .shell {
      padding-inline: var(--x-2);
    }

    .controls {
      column-gap: var(--x-2);
    }

    .workspace {
      display: grid;
      grid-template-columns: min(var(--rail), 50%) minmax(0, 1fr);
      grid-template-areas: 'rail stage';
    }

    main {
      grid-area: stage;
      padding-inline-start: var(--x-3);
      align-self: start;
      position: sticky;
      inset-block-start: 0;
    }

    .rail {
      grid-area: rail;
      max-block-size: 100dvh;
      overflow-y: auto;
      margin-inline-start: calc(-1 * var(--x-1));
      padding-inline: var(--x-1) var(--x-2);
      border-block-start: 0;
      border-inline-end: var(--hairline) solid var(--c-faint);
    }
  }
</style>
