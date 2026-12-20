<script lang="ts">
  import { resolve } from '$app/paths';
  import type { Session } from '$content/sessions';
  import { t } from '$lib/i18n';

  let { session, current }: { session: Session; current: boolean } = $props();
</script>

<a
  tabindex="0"
  href="{resolve('/s/[slug]', { slug: session.slug })}/"
  data-band={session.band}
  aria-current={current ? 'page' : undefined}
>
  <span class="marker" aria-hidden="true">{current ? t('index.current') : ''}</span>
  <span>{String(session.number).padStart(3, '0')}</span>
  <span class="details">
    <span class="title">{t(session.titleKey)}</span>
    <span class="mode">{t(session.modeKey)}</span>
  </span>
</a>

<style>
  a,
  .details {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--x-1);
  }

  a {
    min-block-size: var(--target-size);
    text-decoration: none;
  }

  .marker {
    inline-size: var(--x-1);
  }

  .details {
    flex: auto;
    justify-content: space-between;
    padding-inline-start: var(--x-1);
  }

  a:not([aria-current]) .mode {
    color: var(--c-dim);
  }

  a[aria-current] {
    color: var(--c-accent);
    font-weight: var(--fw-medium);
  }

  a:hover .title,
  a:focus-visible .title,
  a:active .title {
    text-decoration: underline;
  }
</style>
