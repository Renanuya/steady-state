<script lang="ts">
  import '../styles/tokens.css';
  import '../styles/tokens.local.css';
  import '../styles/base.css';
  import regular from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2?url';
  import { resolve } from '$app/paths';
  import { afterNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import { sessions } from '$content/sessions';
  import { SITE } from '$lib/config';
  import { t } from '$lib/i18n';
  import { player } from '$lib/player/controller.svelte';
  import { locale } from '$lib/player/locale.svelte';
  import { bindMediaSession, describeMedia } from '$lib/player/media-session';
  import { onStage, shortcuts, step } from '$lib/player/shortcuts.svelte';
  import { wakeLock } from '$lib/player/wake-lock.svelte';
  import IndexRow from '$lib/ui/IndexRow.svelte';
  import LocaleToggle from '$lib/ui/LocaleToggle.svelte';
  import Rule from '$lib/ui/Rule.svelte';
  import Shortcuts from '$lib/ui/Shortcuts.svelte';
  import ThemeToggle from '$lib/ui/ThemeToggle.svelte';
  import Transport from '$lib/ui/Transport.svelte';
  import { onMount } from 'svelte';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();
  let shown = $derived(
    page.route.id === '/' ? player.session : sessions.find(({ slug }) => slug === page.params.slug)
  );
  // Away from the stage, the index still points at what is playing.
  let selected = $derived(shown ?? (player.used ? player.session : undefined));

  let stage: HTMLElement;
  // On wide screens the stage scrolls, not the window, so the router cannot reset it.
  afterNavigate(({ from, to, type }) => {
    if (type === 'enter' || to?.url.hash || from?.url.pathname === to?.url.pathname) return;
    stage.scrollTop = 0;
  });

  onMount(() => {
    // A shared session link beats the last session of an earlier visit.
    player.restore(sessions.find(({ slug }) => slug === page.params.slug));
    shortcuts.restore();
    wakeLock.init();
    void locale.restore();
    bindMediaSession({
      play: () => void player.begin(),
      pause: () => void player.pause(),
      previoustrack: () => step(-1),
      nexttrack: () => step(1)
    });
  });

  $effect(() => {
    if (player.used) describeMedia(t(player.session.titleKey), t('site.title'), player.active);
  });
  $effect(() => void wakeLock.sync(player.active));

  const navigation = [
    ['/science/', 'nav.science'],
    ['/safety/', 'nav.safety'],
    ['/about/', 'nav.about'],
    ['/contribute/', 'nav.contribute']
  ] as const;
</script>

<svelte:window onkeydown={shortcuts.handle} />
<svelte:document onvisibilitychange={() => wakeLock.sync(player.active)} />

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
      <LocaleToggle />
      <ThemeToggle />
      <Shortcuts />
    </div>
  </header>
  <Rule />

  <div class="workspace">
    <main id="main" tabindex="-1" bind:this={stage}>
      {@render children()}
    </main>

    <div class="rail">
      <nav aria-labelledby="sessions">
        <h2 id="sessions">{t('nav.sessions')}</h2>
        <ol>
          {#each sessions as session (session.slug)}
            <li>
              <IndexRow
                {session}
                current={session === selected ? (shown ? 'page' : 'true') : undefined}
              />
            </li>
          {/each}
        </ol>
      </nav>

      <footer>
        <nav aria-label={t('nav.site')}>
          {#each navigation as [path, label] (path)}
            <span>
              <a
                tabindex="0"
                href={resolve(path)}
                aria-current={page.url.pathname === path ? 'page' : undefined}
              >
                {t(label)}
              </a><span aria-hidden="true">{t('separator')}</span>
            </span>
          {/each}
          <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
          <a tabindex="0" href={SITE.repoUrl} target="_blank" rel="external noreferrer">
            {t('nav.source')}
          </a>
        </nav>
      </footer>
    </div>
  </div>

  {#if player.used}
    <Transport away={!onStage()} />
  {/if}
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

  @media (width < 30rem) {
    .brand {
      font-size: inherit;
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

  footer nav {
    column-gap: 0;
  }

  footer nav > span {
    white-space: pre;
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
      grid-template-rows: auto auto minmax(0, 1fr) auto;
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
