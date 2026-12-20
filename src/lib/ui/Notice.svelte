<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t } from '$lib/i18n';

  let { children }: { children: Snippet } = $props();
</script>

<p>
  <span aria-hidden="true">{t('notice.symbol')}</span>
  {@render children()}
</p>

<style>
  p {
    color: var(--c-fg);
    background: var(--c-raised);
    padding: var(--s-1) var(--x-2);
    border-inline-start: var(--hairline) solid var(--c-dim);
  }
</style>
