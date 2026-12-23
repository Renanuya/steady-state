<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { pages } from '$lib/i18n/en/pages';

  addMessages(pages);
</script>

<script lang="ts">
  import { resolve } from '$app/paths';
  import { SITE } from '$lib/config';
  import { t } from '$lib/i18n';
  import PageHeading from '$lib/ui/PageHeading.svelte';
  import Prose from '$lib/ui/Prose.svelte';
</script>

<svelte:head>
  <meta name="robots" content="noindex" />
</svelte:head>

<PageHeading titleKey="page.notFound" />

<Prose>
  <p>{t('notFound.text')}</p>
  <p>{t('notFound.tone')}</p>
  <ul class="links">
    <li><a tabindex="0" href={resolve('/')}>{t('notFound.home')}</a></li>
    <li>
      <a tabindex="0" href="{SITE.repoUrl}/issues" target="_blank" rel="external noreferrer">
        {t('notFound.report')}
      </a>
    </li>
  </ul>
</Prose>
