<script lang="ts">
  import { page } from '$app/state';
  import { SITE } from '$lib/config';
  import { t } from '$lib/i18n';

  let { title, description }: { title: string; description: string } = $props();
  let full = $derived([title, t('site.title')].join(t('separator')));
  let url = $derived(SITE.url + page.url.pathname);
</script>

<svelte:head>
  <title>{full}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={t('site.title')} />
  <meta property="og:title" content={full} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  <meta property="og:image" content={`${SITE.url}/og.png`} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>
