<script lang="ts">
  import { t, type MessageKey } from '$lib/i18n';
  import Meta from './Meta.svelte';

  type PageKey = Extract<MessageKey, `page.${string}`>;
  let { titleKey }: { titleKey: PageKey } = $props();
  // Every page.* title has a meta.* description beside it.
  let descriptionKey = $derived(titleKey.replace('page.', 'meta.') as MessageKey);
</script>

<Meta title={t(titleKey)} description={t(descriptionKey)} />

<h1>{t(titleKey)}</h1>
