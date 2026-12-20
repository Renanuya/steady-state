<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t } from '$lib/i18n';

  let { children }: { children: Snippet } = $props();
</script>

<kbd>
  <span aria-hidden="true">{t('control.open')}</span>{@render children()}<span aria-hidden="true">
    {t('control.close')}
  </span>
</kbd>
