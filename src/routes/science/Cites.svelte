<script lang="ts">
  import { references } from '$content/references';
  import { t } from '$lib/i18n';

  /** Short links to the papers behind a claim, such as "Kim et al. 2023". */
  let { ids }: { ids: readonly string[] } = $props();
  let sources = $derived(
    ids.map((id) => {
      const source = references.find((ref) => ref.id === id);
      // Every page is prerendered, so a mistyped id stops the build.
      if (!source) throw new Error(`Unknown reference: ${id}`);
      return source;
    })
  );

  function short(authors: string) {
    const names = authors.split(', ').map((name) => name.replace(/ \S+$/, ''));
    return names.length > 2 ? t('science.etAl', { name: names[0] }) : names.join(t('science.and'));
  }
</script>

<div>
  {#each sources as { id, authors, year, doi }, i (id)}
    <span>
      <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
      <a tabindex="0" href="https://doi.org/{doi}" target="_blank" rel="external noreferrer">
        {short(authors)}
        {year}
      </a>
      {#if i < sources.length - 1}{t('separator')}{/if}
    </span>
  {/each}
</div>

<style>
  div {
    display: flex;
    flex-wrap: wrap;
    column-gap: var(--x-1);
    color: var(--c-dim);
    font-size: var(--fs-note);
    line-height: var(--lh-note);
  }

  /* The separator stays beside its link, even when a long name takes two lines. */
  span {
    display: flex;
    align-items: center;
    column-gap: var(--x-1);
  }

  a {
    display: inline-flex;
    align-items: center;
    min-block-size: var(--target-size);
  }
</style>
