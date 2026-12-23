<script lang="ts">
  import { resolve } from '$app/paths';
  import type { Session } from '$content/sessions';
  import { t } from '$lib/i18n';

  let { session, current }: { session: Session; current?: 'page' | 'true' } = $props();
</script>

<a
  tabindex="0"
  href="{resolve('/s/[slug]', { slug: session.slug })}/"
  data-band={session.band}
  aria-current={current}
>
  <span class="marker" aria-hidden="true">{t('index.current')}</span>
  <span class="number">{String(session.number).padStart(3, '0')}</span>
  <span class="title">{t(session.titleKey)}</span>
  <span class="leader" aria-hidden="true">{t('index.leader').repeat(80)}</span>
  <span class="mode">{t(session.needs.headphones ? 'output.headphones' : 'output.speakers')}</span>
</a>

<style>
  a {
    display: grid;
    grid-template-columns: var(--x-1) auto auto minmax(0, 1fr) auto;
    align-items: center;
    column-gap: var(--x-1);
    min-block-size: max(var(--target-size), var(--s-3));
    padding-inline: var(--x-1);
    text-decoration: none;
    font-size: var(--fs-rail);
    transition: none;
  }

  .marker {
    visibility: hidden;
  }

  .number,
  .leader,
  .mode {
    color: var(--c-dim);
    font-size: var(--fs-small);
  }

  .leader {
    white-space: nowrap;
    overflow: hidden;
  }

  a:is([aria-current], :hover, :focus-visible, :active) {
    color: var(--c-bg);
    background: var(--c-accent);
    font-weight: var(--fw-medium);
  }

  a:is([aria-current], :hover, :focus-visible, :active) span {
    color: inherit;
    visibility: visible;
  }

  a:is(:hover, :focus-visible, :active) .title {
    text-decoration: underline;
  }

  @container (width < 36ch) {
    a {
      grid-template-columns: var(--x-1) auto minmax(0, 1fr);
    }

    .leader {
      display: none;
    }

    .mode {
      grid-column: 3;
    }
  }

  @container (width < 24ch) {
    .title,
    .mode {
      grid-column: 2 / -1;
    }
  }
</style>
