<script lang="ts">
  import type { Reference } from '$content/schema';
  import { t } from '$lib/i18n';

  /** Lists the given ids, in order. The caller chooses the source to keep pages small. */
  let { ids, from }: { ids: readonly string[]; from: readonly Reference[] } = $props();
  let shown = $derived(ids.flatMap((id) => from.filter((ref) => ref.id === id)));
</script>

<ul>
  {#each shown as { id, authors, year, title, venue, doi } (id)}
    <li>
      {authors} ({year}).
      <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
      <a tabindex="0" href="https://doi.org/{doi}" target="_blank" rel="external noreferrer">
        {title}
      </a>.
      <em>{venue.replace(/\.$/, '')}</em>. {t('refs.doi')}
      {doi}
    </li>
  {/each}
</ul>

<style>
  ul {
    display: grid;
    gap: var(--s-1);
    max-inline-size: var(--measure);
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--fs-note);
    line-height: var(--lh-note);
  }

  em {
    color: var(--c-dim);
  }
</style>
