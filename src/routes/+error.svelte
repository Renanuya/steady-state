<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { pages } from '$lib/i18n/en/pages';

  addMessages(pages);
</script>

<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import PageHeading from '$lib/ui/PageHeading.svelte';
  import NotFound from './404/+page.svelte';
  import Prose from '$lib/ui/Prose.svelte';
</script>

{#if page.status === 404}
  <!-- The static host answers unknown addresses with a copy of /404/, so show the same page. -->
  <NotFound />
{:else}
  <PageHeading titleKey="page.error" />

  <Prose>
    <p>{t('loadError.text')}</p>
    <ul class="links">
      <li><Button onclick={() => location.reload()}>{t('loadError.reload')}</Button></li>
      <li><a tabindex="0" href={resolve('/')}>{t('notFound.home')}</a></li>
    </ul>
  </Prose>
{/if}
