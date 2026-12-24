<script module lang="ts">
  import { addMessages } from '$lib/i18n';
  import { science } from '$lib/i18n/en/science';

  addMessages(science);
</script>

<script lang="ts">
  import { references } from '$content/references';
  import { resolve } from '$app/paths';
  import { t } from '$lib/i18n';
  import Graded from '$lib/ui/Graded.svelte';
  import PageHeading from '$lib/ui/PageHeading.svelte';
  import Prose from '$lib/ui/Prose.svelte';
  import RefList from '$lib/ui/RefList.svelte';
  import Cites from '../Cites.svelte';
  import { myths } from './myths';

  const cited = [...new Set(myths.flatMap(({ refs }) => refs))].sort();
</script>

<PageHeading titleKey="page.myths" />

<Prose>
  <p class="lead">{t('myths.lead')}</p>
  <p class="links">
    <a tabindex="0" href="{resolve('/science/')}#grades">{t('myths.grades')}</a>
  </p>

  {#each myths as { id, refs } (id)}
    <article>
      <Graded grade="D"><h2>{t(`myths.${id}.claim`)}</h2></Graded>
      <p>{t(`myths.${id}.text`)}</p>
      <Cites ids={refs} />
    </article>
  {/each}

  <section>
    <h2>{t('science.references.title')}</h2>
    <RefList ids={cited} from={references} />
  </section>
</Prose>

<style>
  .lead {
    font-size: var(--fs-rail);
  }

  p {
    text-wrap: pretty;
  }

  article,
  section {
    display: grid;
    gap: var(--s-1);
    border-block-start: var(--hairline) solid var(--c-faint);
  }

  /* Prose indents lists for their markers. References have none. */
  section :global(ul) {
    padding: 0;
  }
</style>
