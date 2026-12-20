<script lang="ts">
  import { t, type MessageKey } from '$lib/i18n';

  let { titleKey }: { titleKey: Extract<MessageKey, `page.${string}`> } = $props();
</script>

<svelte:head>
  <title>{t(titleKey)}{t('separator')}{t('site.title')}</title>
</svelte:head>

<h1>{t(titleKey)}</h1>
