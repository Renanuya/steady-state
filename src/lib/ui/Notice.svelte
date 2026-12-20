<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t } from '$lib/i18n';

  let { children }: { children: Snippet } = $props();
</script>

<p>
  <span aria-hidden="true">{t('notice.symbol')}</span>
  <span>{@render children()}</span>
</p>

<style>
  p {
    display: flex;
    gap: var(--x-1);
    color: var(--c-fg);
    background: var(--c-raised);
    padding: var(--s-1) var(--x-1);
    border-inline-start: var(--hairline) solid var(--c-dim);
    font-size: var(--fs-note);
    line-height: var(--lh-note);
    max-inline-size: none;
  }

  span:first-child {
    color: var(--c-accent);
    font-size: var(--fs-rail);
    line-height: var(--lh-tight);
  }

  span:last-child {
    max-inline-size: var(--measure);
  }
</style>
