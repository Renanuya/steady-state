<script lang="ts">
  import { references } from '$content/references';
  import { t } from '$lib/i18n';

  /** Omit ids to list every reference. */
  let { ids }: { ids?: readonly string[] } = $props();
  let shown = $derived(
    ids ? ids.flatMap((id) => references.filter((ref) => ref.id === id)) : references
  );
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
